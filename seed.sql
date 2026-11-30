-- Sample data for The Daily News
-- Run ONCE against an empty database (IDs are fixed, so a second run will fail on duplicates).
-- Order matters because of foreign keys:
-- authors, categories, tags -> articles -> article_tags

-- 1. Authors
insert into authors (id, name, email, bio) values
  ('cm5a1b2c30000author0001', 'Jane Doe',     'jane.doe@example.com',     'Political correspondent covering city and national government.'),
  ('cm5a1b2c30000author0002', 'Budi Santoso', 'budi.santoso@example.com', 'Business and economy reporter.'),
  ('cm5a1b2c30000author0003', 'Maria Lopez',  'maria.lopez@example.com',  'Technology and science writer.');

-- 2. Categories (parents first, then sub-categories)
insert into categories (id, name, slug, parent_id) values
  ('cm5a1b2c30000categ0001', 'Politics',   'politics',   null),
  ('cm5a1b2c30000categ0002', 'Business',   'business',   null),
  ('cm5a1b2c30000categ0003', 'Technology', 'technology', null),
  ('cm5a1b2c30000categ0004', 'Startups',   'startups',   'cm5a1b2c30000categ0003');

-- 3. Tags
insert into tags (id, name, slug) values
  ('cm5a1b2c30000tag000001', 'Budget',   'budget'),
  ('cm5a1b2c30000tag000002', 'Economy',  'economy'),
  ('cm5a1b2c30000tag000003', 'AI',       'ai'),
  ('cm5a1b2c30000tag000004', 'Election', 'election');

-- 4. Articles (only status 'published' shows on the public pages)
insert into articles (id, author_id, category_id, headline, slug, main, status, postdate) values
  ('cm5a1b2c30000artic0001',
   'cm5a1b2c30000author0001', 'cm5a1b2c30000categ0001',
   'City council approves new budget',
   'city-council-approves-new-budget',
   'The city council voted 7 to 2 on Tuesday to approve next year''s budget, which increases spending on public transport and road repairs while freezing administrative costs. Supporters called it a balanced plan, while opponents warned about rising debt.',
   'published', now() - interval '1 hour'),

  ('cm5a1b2c30000artic0002',
   'cm5a1b2c30000author0002', 'cm5a1b2c30000categ0002',
   'Local exports grow for third straight quarter',
   'local-exports-grow-third-quarter',
   'Export figures released this week show steady growth driven by manufacturing and agriculture. Analysts expect the trend to continue if currency conditions remain stable.',
   'published', now() - interval '5 hours'),

  ('cm5a1b2c30000artic0003',
   'cm5a1b2c30000author0003', 'cm5a1b2c30000categ0004',
   'Young startups turn to AI for customer support',
   'startups-turn-to-ai-customer-support',
   'A growing number of early-stage companies are replacing basic helpdesk work with AI assistants. Founders say it saves money, but customers still ask for a human option when problems get complicated.',
   'published', now() - interval '1 day'),

  ('cm5a1b2c30000artic0004',
   'cm5a1b2c30000author0001', 'cm5a1b2c30000categ0001',
   'What to know before the next election',
   'what-to-know-before-next-election',
   'A short guide to registration deadlines, polling places, and the main issues on the ballot.',
   'draft', now());

-- 5. Article tags
insert into article_tags (article_id, tag_id) values
  ('cm5a1b2c30000artic0001', 'cm5a1b2c30000tag000001'),
  ('cm5a1b2c30000artic0001', 'cm5a1b2c30000tag000002'),
  ('cm5a1b2c30000artic0002', 'cm5a1b2c30000tag000002'),
  ('cm5a1b2c30000artic0003', 'cm5a1b2c30000tag000003'),
  ('cm5a1b2c30000artic0004', 'cm5a1b2c30000tag000004');