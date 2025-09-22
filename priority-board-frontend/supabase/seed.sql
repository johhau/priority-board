-- Insert sample teams
INSERT INTO teams (id, name, color, members, "order") VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Frontend Team', '#3B82F6', ARRAY['Alice', 'Bob', 'Charlie'], 0),
  ('550e8400-e29b-41d4-a716-446655440002', 'Backend Team', '#10B981', ARRAY['David', 'Eve'], 1),
  ('550e8400-e29b-41d4-a716-446655440003', 'Design Team', '#F59E0B', ARRAY['Frank', 'Grace'], 2);

-- Insert sample tasks
INSERT INTO tasks (id, title, why, dependencies, estimated_weeks, team_id, "order", priority) VALUES
  ('450e8400-e29b-41d4-a716-446655440001', 'Build User Dashboard', 'Users need a central place to view their data and analytics', ARRAY['API Integration'], 3, '550e8400-e29b-41d4-a716-446655440001', 0, 'high'),
  ('450e8400-e29b-41d4-a716-446655440002', 'Implement Authentication', 'Secure user access and protect sensitive data', ARRAY[], 2, '550e8400-e29b-41d4-a716-446655440001', 1, 'high'),
  ('450e8400-e29b-41d4-a716-446655440003', 'Create API Endpoints', 'Frontend needs data access for all features', ARRAY['Database Schema'], 4, '550e8400-e29b-41d4-a716-446655440002', 0, 'high'),
  ('450e8400-e29b-41d4-a716-446655440004', 'Setup Database', 'Store application data reliably and efficiently', ARRAY[], 1, '550e8400-e29b-41d4-a716-446655440002', 1, 'medium'),
  ('450e8400-e29b-41d4-a716-446655440005', 'Design System Components', 'Consistent UI/UX across the application', ARRAY[], 2, '550e8400-e29b-41d4-a716-446655440003', 0, 'medium'),
  ('450e8400-e29b-41d4-a716-446655440006', 'User Research', 'Understand user needs and pain points', ARRAY[], 3, '550e8400-e29b-41d4-a716-446655440003', 1, 'low');