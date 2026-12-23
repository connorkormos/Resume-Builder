"""Batch field saves enforce profile ownership and persist atomically."""

import os
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy.exc import SQLAlchemyError

from app import app, db
from models import Profile, Profile_Field, User
from routes.Profile_Routes.profile_builders import add_profile_section


def document(*paragraphs):
    return [{"type": "paragraph", "children": [{"text": text}]} for text in paragraphs]


class ProfileFieldRoutesTest(unittest.TestCase):
    def setUp(self):
        app.config.update(TESTING=True)
        self.context = app.app_context()
        self.context.push()
        db.create_all()
        owner = User(first_name="Owner", email="owner@example.test", password_hash="unused")
        other = User(first_name="Other", email="other@example.test", password_hash="unused")
        profiles = [Profile(user=user, title=str(i)) for i, user in enumerate([owner, owner, other])]
        db.session.add_all(profiles)
        self.fields = []
        for profile in profiles:
            section = add_profile_section(profile, "header")
            self.fields.extend(section.subsections[0].fields)
        for field in self.fields:
            field.value = document("Original")
        db.session.commit()
        self.original = [field.to_dict() for field in self.fields]
        self.profile_id = profiles[0].id
        self.other_profile_id = profiles[2].id
        self.client = app.test_client()
        with self.client.session_transaction() as session:
            session["user_id"] = owner.id

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.context.pop()

    def save(self, fields, profile_id=None):
        return self.client.patch(
            f"/profiles/{profile_id or self.profile_id}/fields", json={"fields": fields}
        )

    def assert_unchanged(self):
        db.session.commit()
        db.session.expire_all()
        for original in self.original:
            self.assertEqual(db.session.get(Profile_Field, original["id"]).to_dict(), original)

    def test_saves_multiple_values_in_request_order_without_changing_metadata(self):
        changes = [
            {"id": self.fields[1].id, "value": [], "label": "Ignored"},
            {"id": self.fields[0].id, "value": document("  Updated", "", "text  "), "position": 99},
        ]
        response = self.save(changes)
        self.assertEqual(response.status_code, 200)
        self.assertEqual([field["id"] for field in response.json["fields"]], [item["id"] for item in changes])
        self.assertEqual([field["value"] for field in response.json["fields"]], [item["value"] for item in changes])
        db.session.expire_all()
        for change in changes:
            field = db.session.get(Profile_Field, change["id"])
            self.assertEqual(field.value, change["value"])
            original = next(item for item in self.original if item["id"] == field.id)
            self.assertEqual(field.label, original["label"])
            self.assertEqual(field.position, original["position"])
            self.assertEqual(field.profile_subsection_id, original["profileSubsectionId"])
        self.assertEqual(self.fields[2].value, document("Original"))

    def test_saves_nested_lists_and_marks_unchanged(self):
        linked_item = {"type": "list-item", "children": [
            {"text": "See "}, {"text": "site", "link": "https://example.com"},
        ]}
        nested = {"type": "ordered-list", "children": [linked_item]}
        value = [
            *document("Introduction"),
            {"type": "unordered-list", "children": [
                {"type": "list-item", "children": [{"text": "First", "bold": True}]},
                {"type": "list-item", "children": [*document("Second"), nested]},
                {"type": "list-item", "children": [{"text": ""}]},
            ]},
        ]
        field_id = self.fields[0].id
        response = self.save([{"id": field_id, "value": value}])
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["fields"][0]["value"], value)
        db.session.expire_all()
        self.assertEqual(db.session.get(Profile_Field, field_id).value, value)

    def test_fields_outside_target_profile_or_missing_reject_entire_batch(self):
        for field_id in [self.fields[2].id, self.fields[4].id, 99999]:
            with self.subTest(field_id=field_id):
                response = self.save([
                    {"id": self.fields[0].id, "value": document("Should not save")},
                    {"id": field_id, "value": document("Wrong profile")},
                ])
                self.assertEqual(response.status_code, 404)
                self.assertEqual(response.json["error"]["code"], "PROFILE_FIELD_NOT_FOUND")
                self.assert_unchanged()

    def test_invalid_entries_and_duplicates_reject_entire_batch(self):
        valid = {"id": self.fields[0].id, "value": document("Should not save")}
        invalid_entries = [None, [], {}, valid, {"id": self.fields[1].id}]
        invalid_entries += [{"id": value, "value": document("text")} for value in [True, "1", 0, -1, 1.5]]
        leaf = {"text": "Example"}
        item = {"type": "list-item", "children": [leaf]}
        bullets = {"type": "unordered-list", "children": [item]}
        invalid_values = [
            None, 1, False, "legacy text", {}, [None], [{}],
            [item],
            [{"type": "unknown", "children": [leaf]}],
            [{"type": "paragraph", "children": [bullets]}],
            [{"type": "paragraph", "children": [{**leaf, "children": []}]}],
            [{"type": "ordered-list", "children": [leaf]}],
            [{"type": "unordered-list", "children": [bullets]}],
            [{"type": "unordered-list", "children": [{**item, "children": [item]}]}],
            [{"type": "unordered-list", "children": [{**item, "children": [leaf, bullets]}]}],
            [{"type": "paragraph", "children": []}],
            [{"type": "paragraph", "children": [None]}],
            document(123),
        ]
        invalid_entries += [{"id": self.fields[1].id, "value": value} for value in invalid_values]
        for entry in invalid_entries:
            with self.subTest(entry=entry):
                response = self.save([valid, entry])
                self.assertEqual(response.status_code, 400)
                self.assertEqual(response.json["error"]["code"], "INVALID_FIELD_UPDATES")
                self.assert_unchanged()

    def test_invalid_request_bodies_return_json_errors(self):
        for body in ["{", "null", "[]", "{}", '{"fields": null}', '{"fields": {}}']:
            with self.subTest(body=body):
                response = self.client.patch(
                    f"/profiles/{self.profile_id}/fields", data=body, content_type="application/json"
                )
                self.assertEqual(response.status_code, 400)
                self.assertEqual(response.json["error"]["code"], "INVALID_FIELD_UPDATES")
        self.assert_unchanged()

    def test_profile_access_and_login_are_required(self):
        for profile_id in [self.other_profile_id, 99999]:
            self.assertEqual(self.save([], profile_id).status_code, 404)
        with self.client.session_transaction() as session:
            session.clear()
        response = self.save([{"id": self.fields[0].id, "value": document("Unauthorized")}])
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json["error"]["code"], "USER_NOT_LOGGED_IN")
        self.assert_unchanged()

    def test_empty_batch_is_a_successful_no_op(self):
        response = self.save([])
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"fields": []})
        self.assert_unchanged()

    def test_title_only_and_combined_saves(self):
        response = self.client.patch(
            f"/profiles/{self.profile_id}/fields", json={"title": "Renamed"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"fields": [], "title": "Renamed"})
        self.assert_unchanged()
        response = self.client.patch(f"/profiles/{self.profile_id}/fields", json={
            "title": "Combined",
            "fields": [{"id": self.fields[0].id, "value": document("Updated")}],
        })
        self.assertEqual(response.status_code, 200)
        db.session.expire_all()
        self.assertEqual(db.session.get(Profile, self.profile_id).title, "Combined")
        self.assertEqual(self.fields[0].value, document("Updated"))

    def test_invalid_title_or_field_prevents_entire_save(self):
        original_title = db.session.get(Profile, self.profile_id).title
        for title in [None, "", "  ", 7, [], {}]:
            response = self.client.patch(f"/profiles/{self.profile_id}/fields", json={
                "title": title,
                "fields": [{"id": self.fields[0].id, "value": document("Must not save")}],
            })
            self.assertEqual(response.status_code, 400)
            self.assert_unchanged()
            self.assertEqual(db.session.get(Profile, self.profile_id).title, original_title)
        response = self.client.patch(f"/profiles/{self.profile_id}/fields", json={
            "title": "Must not save",
            "fields": [{"id": self.fields[2].id, "value": document("Wrong profile")}],
        })
        self.assertEqual(response.status_code, 404)
        self.assert_unchanged()
        self.assertEqual(db.session.get(Profile, self.profile_id).title, original_title)

    def test_database_failure_rolls_back_all_values(self):
        real_flush = db.session.flush
        original_title = db.session.get(Profile, self.profile_id).title

        def fail_after_flush():
            real_flush()
            raise SQLAlchemyError("Simulated failure")

        with patch.object(db.session, "commit", side_effect=fail_after_flush):
            response = self.client.patch(f"/profiles/{self.profile_id}/fields", json={
                "title": "Should roll back",
                "fields": [{"id": field.id, "value": document("Should roll back")} for field in self.fields[:2]],
            })
        self.assertEqual(response.status_code, 500)
        self.assertEqual(response.json["error"]["code"], "ERROR_UPDATING_PROFILE_FIELDS")
        self.assert_unchanged()
        self.assertEqual(db.session.get(Profile, self.profile_id).title, original_title)


if __name__ == "__main__":
    unittest.main()
