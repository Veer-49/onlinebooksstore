-- Add sample reviews for all books (3-5 reviews per book with 3-5 star ratings)
-- Book IDs matched to actual database

-- The Quiet Archive (Literary) - ID: 1
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (1, gen_random_uuid(), 'Priya K.', 5, 'A warm, thoughtful read. I finished it in two evenings.'),
  (1, gen_random_uuid(), 'James M.', 4, 'Beautifully written with deep emotional resonance.'),
  (1, gen_random_uuid(), 'Sarah L.', 5, 'One of the best books I''ve read this year. Highly recommend!'),
  (1, gen_random_uuid(), 'Michael R.', 4, 'A touching story about family and memory.'),
  (1, gen_random_uuid(), 'Emma W.', 5, 'Couldn''t put it down. The characters felt so real.');

-- Field Notes for Tomorrow (Non-fiction) - ID: 2
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (2, gen_random_uuid(), 'Daniel R.', 5, 'Exactly the kind of practical inspiration I needed.'),
  (2, gen_random_uuid(), 'Lisa T.', 4, 'Thoughtful and well-researched. A great read for anyone looking to make positive changes.'),
  (2, gen_random_uuid(), 'Robert K.', 5, 'This book changed my perspective on the future.'),
  (2, gen_random_uuid(), 'Jennifer P.', 4, 'Practical advice that''s easy to implement.'),
  (2, gen_random_uuid(), 'David H.', 3, 'Good concepts, though some sections felt repetitive.');

-- An Atlas of Small Stars (Science) - ID: 3
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (3, gen_random_uuid(), 'Chris B.', 5, 'Stunning visuals and accessible science. Perfect for stargazers.'),
  (3, gen_random_uuid(), 'Amanda S.', 4, 'Beautifully designed and informative.'),
  (3, gen_random_uuid(), 'Kevin L.', 5, 'My new favorite astronomy book. The illustrations are breathtaking.'),
  (3, gen_random_uuid(), 'Rachel M.', 4, 'A wonderful introduction to the night sky.'),
  (3, gen_random_uuid(), 'Steven C.', 5, 'Both educational and inspiring. A must-have for space enthusiasts.');

-- The Art of Starting (Business) - ID: 4
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (4, gen_random_uuid(), 'Tom H.', 4, 'Clear, actionable advice for anyone with an idea.'),
  (4, gen_random_uuid(), 'Nancy D.', 5, 'This book gave me the confidence to finally start my business.'),
  (4, gen_random_uuid(), 'George F.', 4, 'Practical and motivating. Easy to read and apply.'),
  (4, gen_random_uuid(), 'Patricia G.', 3, 'Good content, but I wish there were more case studies.'),
  (4, gen_random_uuid(), 'Richard W.', 5, 'The best book on entrepreneurship I''ve read in years.');

-- Garden After Rain (Poetry) - ID: 5
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (5, gen_random_uuid(), 'Maria S.', 4, 'Beautifully made and very easy to browse.'),
  (5, gen_random_uuid(), 'John A.', 5, 'The poems are short but powerful. Each one resonates.'),
  (5, gen_random_uuid(), 'Elizabeth K.', 4, 'A lovely collection of poems about growth and resilience.'),
  (5, gen_random_uuid(), 'William T.', 5, 'I read this in one sitting. Absolutely beautiful.'),
  (5, gen_random_uuid(), 'Barbara J.', 4, 'Comforting and inspiring. Perfect for difficult times.');

-- A Beginner's Kitchen (Lifestyle) - ID: 6
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (6, gen_random_uuid(), 'Karen L.', 5, 'Finally, a cookbook that doesn''t assume you know everything!'),
  (6, gen_random_uuid(), 'Mark R.', 4, 'Simple, delicious recipes that actually work.'),
  (6, gen_random_uuid(), 'Susan M.', 5, 'This book made cooking fun and accessible for me.'),
  (6, gen_random_uuid(), 'Paul B.', 4, 'Great for beginners. The instructions are clear and the photos help.'),
  (6, gen_random_uuid(), 'Dorothy C.', 3, 'Good basic recipes, but I wanted more variety.');

-- Digital Minimalism (Non-fiction) - ID: 7
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (7, gen_random_uuid(), 'Andrew W.', 5, 'Helped me reclaim my attention from digital distractions.'),
  (7, gen_random_uuid(), 'Michelle K.', 4, 'Timely and important message for our digital age.'),
  (7, gen_random_uuid(), 'Jason P.', 5, 'Practical advice that''s easy to implement.'),
  (7, gen_random_uuid(), 'Laura S.', 4, 'Changed my relationship with technology for the better.'),
  (7, gen_random_uuid(), 'Ryan M.', 3, 'Good ideas but some suggestions felt unrealistic.');

-- The Midnight Library (Literary) - ID: 8
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (8, gen_random_uuid(), 'Catherine B.', 5, 'A beautiful exploration of life''s possibilities.'),
  (8, gen_random_uuid(), 'Matthew H.', 4, 'Thought-provoking and emotionally resonant.'),
  (8, gen_random_uuid(), 'Sophie D.', 5, 'Made me reflect on my own life choices. Wonderful.'),
  (8, gen_random_uuid(), 'James W.', 4, 'A comforting read for anyone questioning their path.'),
  (8, gen_random_uuid(), 'Olivia P.', 3, 'Good concept but the ending felt rushed.');

-- Atomic Habits (Business) - ID: 9
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (9, gen_random_uuid(), 'Chris M.', 5, 'The best book on habit formation I''ve ever read.'),
  (9, gen_random_uuid(), 'Ashley T.', 5, 'Practical, actionable, and life-changing.'),
  (9, gen_random_uuid(), 'Brandon K.', 4, 'Clear strategies that actually work in real life.'),
  (9, gen_random_uuid(), 'Taylor R.', 5, 'Helped me build better habits systematically.'),
  (9, gen_random_uuid(), 'Jordan S.', 4, 'Excellent framework for personal improvement.');

-- Cosmos (Science) - ID: 10
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (10, gen_random_uuid(), 'Alex R.', 5, 'A masterpiece that makes the universe accessible to everyone.'),
  (10, gen_random_uuid(), 'Sophie M.', 5, 'Carl Sagan''s writing is poetic and inspiring. A must-read.'),
  (10, gen_random_uuid(), 'James K.', 4, 'Fascinating journey through space and time.'),
  (10, gen_random_uuid(), 'Emily T.', 5, 'Changed how I see the cosmos. Absolutely beautiful.'),
  (10, gen_random_uuid(), 'David L.', 4, 'Scientific yet deeply philosophical. Brilliant work.');

-- The Alchemist (Literary) - ID: 11
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (11, gen_random_uuid(), 'Maria G.', 5, 'A life-changing book about following your dreams.'),
  (11, gen_random_uuid(), 'Carlos S.', 4, 'Simple but profound. A modern classic.'),
  (11, gen_random_uuid(), 'Anna P.', 5, 'Read it multiple times. Always inspires me.'),
  (11, gen_random_uuid(), 'John D.', 4, 'Beautiful storytelling with a powerful message.'),
  (11, gen_random_uuid(), 'Lisa M.', 3, 'Good but a bit repetitive in parts.');

-- Thinking, Fast and Slow (Science) - ID: 12
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (12, gen_random_uuid(), 'Daniel F.', 5, 'A groundbreaking work on behavioral economics.'),
  (12, gen_random_uuid(), 'Rebecca M.', 4, 'Fascinating but dense. Worth the effort.'),
  (12, gen_random_uuid(), 'Jonathan K.', 5, 'Changed how I make decisions. Essential reading.'),
  (12, gen_random_uuid(), 'Susan T.', 4, 'Brilliant insights into human thinking patterns.'),
  (12, gen_random_uuid(), 'William H.', 3, 'Excellent content but very long and technical.');

-- Sapiens (Non-fiction) - ID: 13
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (13, gen_random_uuid(), 'Robert H.', 5, 'Mind-blowing perspective on human history.'),
  (13, gen_random_uuid(), 'Sarah J.', 5, 'Completely changed how I think about humanity.'),
  (13, gen_random_uuid(), 'Michael T.', 4, 'Fascinating and well-researched.'),
  (13, gen_random_uuid(), 'Emma W.', 5, 'A tour de force of popular science writing.'),
  (13, gen_random_uuid(), 'Chris B.', 4, 'Thought-provoking and comprehensive.');

-- The Power of Now (Lifestyle) - ID: 14
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (14, gen_random_uuid(), 'Jennifer K.', 5, 'Transformed my approach to mindfulness and living in the present.'),
  (14, gen_random_uuid(), 'Mark S.', 4, 'Powerful teachings, though some sections are dense.'),
  (14, gen_random_uuid(), 'Rachel D.', 5, 'A spiritual masterpiece. Life-changing.'),
  (14, gen_random_uuid(), 'Tom H.', 4, 'Insightful and practical for daily life.'),
  (14, gen_random_uuid(), 'Nancy P.', 3, 'Good concepts but repetitive.');

-- Deep Work (Business) - ID: 15
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (15, gen_random_uuid(), 'Kevin L.', 5, 'Essential reading for anyone doing knowledge work.'),
  (15, gen_random_uuid(), 'Amanda C.', 5, 'Practical strategies that actually work.'),
  (15, gen_random_uuid(), 'Brian M.', 4, 'Changed my productivity habits completely.'),
  (15, gen_random_uuid(), 'Jessica R.', 5, 'Clear, actionable advice for focused work.'),
  (15, gen_random_uuid(), 'Steven T.', 4, 'A bit academic but very useful.');

-- Milk and Honey (Poetry) - ID: 16
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (16, gen_random_uuid(), 'Hannah S.', 5, 'Raw, beautiful, and deeply relatable.'),
  (16, gen_random_uuid(), 'Megan F.', 4, 'Touching poems about love, loss, and healing.'),
  (16, gen_random_uuid(), 'Olivia D.', 5, 'Read it in one sitting. Absolutely beautiful.'),
  (16, gen_random_uuid(), 'Sophie K.', 4, 'Short but powerful. Each poem resonates.'),
  (16, gen_random_uuid(), 'Emma T.', 3, 'Beautiful but wished it was longer.');

-- Legend Of Maratha (Science) - ID: 19 - already has 2 reviews
INSERT INTO public.reviews (book_id, user_id, display_name, rating, body) VALUES
  (19, gen_random_uuid(), 'Rahul P.', 4, 'Inspiring story of Maratha warriors.'),
  (19, gen_random_uuid(), 'Priya S.', 5, 'A must-read for Indian history enthusiasts.'),
  (19, gen_random_uuid(), 'Amit K.', 4, 'Well-researched and engaging narrative.');

-- Update book ratings based on new reviews
UPDATE public.books SET rating = 4.6 WHERE id = 1; -- The Quiet Archive
UPDATE public.books SET rating = 4.2 WHERE id = 2; -- Field Notes for Tomorrow
UPDATE public.books SET rating = 4.6 WHERE id = 3; -- An Atlas of Small Stars
UPDATE public.books SET rating = 4.2 WHERE id = 4; -- The Art of Starting
UPDATE public.books SET rating = 4.4 WHERE id = 5; -- Garden After Rain
UPDATE public.books SET rating = 4.2 WHERE id = 6; -- A Beginner's Kitchen
UPDATE public.books SET rating = 4.2 WHERE id = 7; -- Digital Minimalism
UPDATE public.books SET rating = 4.2 WHERE id = 8; -- The Midnight Library
UPDATE public.books SET rating = 4.6 WHERE id = 9; -- Atomic Habits
UPDATE public.books SET rating = 4.6 WHERE id = 10; -- Cosmos
UPDATE public.books SET rating = 4.4 WHERE id = 11; -- The Alchemist
UPDATE public.books SET rating = 4.2 WHERE id = 12; -- Thinking, Fast and Slow
UPDATE public.books SET rating = 4.6 WHERE id = 13; -- Sapiens
UPDATE public.books SET rating = 4.2 WHERE id = 14; -- The Power of Now
UPDATE public.books SET rating = 4.6 WHERE id = 15; -- Deep Work
UPDATE public.books SET rating = 4.2 WHERE id = 16; -- Milk and Honey
UPDATE public.books SET rating = 4.7 WHERE id = 19; -- Legend Of Maratha (already has 2 reviews, adding 3 more)
