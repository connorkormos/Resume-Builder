"""Update profile content after checking the current session's ownership."""

from flask import session
from werkzeug.exceptions import BadRequest, Forbidden, NotFound, Unauthorized

from models import Profile_Field, Profile_Section, Profile_Subsection

_LIST_TYPES = ("ordered-list", "unordered-list")
_BLOCK_TYPES = ("paragraph", *_LIST_TYPES)


def validate_profile_field_value(value):
    """Accept empty fields or Slate paragraphs and lists."""
    if not isinstance(value, list):
        raise BadRequest(description="Each field value must be an array.")
    for block in value:
        _validate_profile_block(block, _BLOCK_TYPES)


def _validate_profile_block(block, allowed_types):
    if not isinstance(block, dict) or block.get("type") not in allowed_types or "text" in block:
        raise BadRequest(description="Invalid block type or nesting in profile field.")

    children = block.get("children")
    if not isinstance(children, list) or not children:
        raise BadRequest(description="Each field block must have a non-empty children array.")

    if block["type"] in _LIST_TYPES:
        for child in children:
            _validate_profile_block(child, ("list-item",))
        return

    # As in withLists, items containing nested lists wrap their text in paragraphs.
    if block["type"] == "list-item" and any(
        isinstance(child, dict) and "children" in child for child in children
    ):
        for child in children:
            _validate_profile_block(child, _BLOCK_TYPES)
        return

    for leaf in children:
        if not isinstance(leaf, dict) or not isinstance(leaf.get("text"), str):
            raise BadRequest(description="Each text node must contain a string.")
        if "children" in leaf or "type" in leaf:
            raise BadRequest(description="Text nodes cannot have children or a block type.")


def update_profile_fields(profile, form_data):
    """Validate a complete batch before applying changes. The caller commits."""
    user_id = session.get("user_id")
    if not user_id:
        raise Unauthorized(description="User not logged in.")
    if profile.user_id != user_id:
        raise Forbidden(description="Only the owner can modify this profile.")

    if not isinstance(form_data, dict):
        raise BadRequest(description="Request body must be a JSON object.")
    field_updates = form_data.get("fields", [] if "title" in form_data else None)
    if not isinstance(field_updates, list):
        raise BadRequest(description="Request body must contain a fields array.")
    if "title" in form_data:
        if not isinstance(form_data["title"], str) or not form_data["title"].strip():
            raise BadRequest(description="Profile title must be a non-empty string.")

    changes = {}
    for field_data in field_updates:
        if not isinstance(field_data, dict):
            raise BadRequest(description="Each field must be an object with an id and value.")
        field_id = field_data.get("id")
        if type(field_id) is not int or field_id <= 0:
            raise BadRequest(description="Each field id must be a positive integer.")
        if field_id in changes:
            raise BadRequest(description="Each field id may appear only once.")
        value = field_data.get("value")
        validate_profile_field_value(value)
        changes[field_id] = value

    fields = (
        Profile_Field.query
        .join(Profile_Field.profile_subsection)
        .join(Profile_Subsection.profile_section)
        .filter(Profile_Section.profile_id == profile.id, Profile_Field.id.in_(changes))
        .all()
    ) if changes else []
    if len(fields) != len(changes):
        raise NotFound(description="One or more fields were not found in this profile.")

    fields_by_id = {field.id: field for field in fields}
    for field_id, value in changes.items():
        fields_by_id[field_id].value = value
    if "title" in form_data:
        profile.title = form_data["title"]
    return [fields_by_id[field_id] for field_id in changes]
