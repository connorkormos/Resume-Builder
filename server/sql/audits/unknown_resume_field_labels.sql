-- Exact labels across all SECTION_DEFINITIONS in server/lib/defaults.py.
-- Additional numbered skills beyond Skill 5 are outside the default set.
SELECT r.id AS resume_id, r.title AS resume_title, r.user_id,
       s.id AS section_id, s.type AS section_type,
       ss.id AS subsection_id, ss.position AS subsection_position,
       f.id AS field_id, f.label AS current_label
FROM fields AS f
JOIN subsections AS ss ON ss.id = f.subsection_id
JOIN sections AS s ON s.id = ss.section_id
JOIN containers AS c ON c.id = s.container_id
JOIN resumes AS r ON r.id = c.resume_id
WHERE f.label IS NULL OR f.label NOT IN (
    'Company', 'Custom Field', 'Dates', 'Degree', 'Description', 'Email',
    'Field of Study', 'Language', 'Link', 'LinkedIn', 'Location', 'Name',
    'Organization', 'Phone', 'Proficiency', 'Relationship', 'Role', 'School',
    'Skill 1', 'Skill 2', 'Skill 3', 'Skill 4', 'Skill 5', 'Summary', 'Title', 'Website'
)
ORDER BY r.id, c.position, c.id, s.position, s.id, ss.position, ss.id, f.position, f.id;
