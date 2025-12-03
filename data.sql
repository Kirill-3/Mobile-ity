USE accessible_games_platform;

INSERT INTO accessibility_options (accessibility_name) VALUES
('Learning Disabilities'),
('Blindness, Low Vision and Colour Blindness'),
('Speech Disabilities'),
('Hearing Impairments'),
('Motor Difficulties')
;

INSERT INTO genres (genre_name) VALUES
('Action'),
('Adventure'),
('Role-Playing'),
('Simulation'),
('Strategy'),
('Sports'),
('Puzzle'),
('Idle'),
('Horror'),
('Educational')
;

INSERT INTO users (username, email, password_hash, admin) VALUES
('admin', 'admin@mobile-ity.com', 'hashed_password_here', TRUE),
('user1', 'user1@gmail.com', 'hashed_password_here', FALSE),
('user2', 'user2@gmail.com', 'hashed_password_here', FALSE),
('user3', 'user3@gmail.com', 'hashed_password_here', FALSE),
('user4', 'user4@gmail.com', 'hashed_password_here', FALSE),
('user5', 'user5@gmail.com', 'hashed_password_here', FALSE),
('user6', 'user6@gmail.com', 'hashed_password_here', FALSE),
('user7', 'user7@gmail.com', 'hashed_password_here', FALSE),
('user8', 'user8@gmail.com', 'hashed_password_here', FALSE),
('user9', 'user9@gmail.com', 'hashed_password_here', FALSE)
;

DELETE FROM games; -- Clear existing data to avoid conflicts

INSERT INTO games (title, genre_id, description, icon_url, trailer_url, release_date, developer, price, age_rating, accessibility_rating, game_url) VALUES
('Clash Royale', 5, 'Battle to defend your tower in the real-time multiplayer PvP card strategy game.', 'clash-royal/icon.jpg', 'https://www.youtube.com/watch?v=1RC1yxqTTd8&pp=ygUUY2xhc2ggcm95YWxlIHRyYWlsZXI%3D', '2016-03-02', 'Supercell', 55.99, 7, 5, 'https://play.google.com/store/apps/details?id=com.supercell.clashroyale'),
('Block Blast', 10, "Enter the world of Block Blast, where every move challenges your strategy and rewards you with satisfying bursts of blocks. Whether you're seeking a relaxing break or a way to sharpen your mind, Block Blast offers an engaging puzzle experience that's easy to enjoy and hard to put down.", 'block-blast/icon.jpg', 'https://www.youtube.com/watch?v=dSwNzquBLcA', '2022-04-03', 'Hungry Studio', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.block.juggle'),
('Subway Surfers', 1, 'Dash as fast as you can through the subway and dodge the oncoming trains in this endless runner phenomenon.', 'subway-surfers/icon.jpg', 'https://www.youtube.com/watch?v=tYysQOHTimo', '2012-05-24', 'SYBO Games', 0, 7, 3, 'https://play.google.com/store/apps/details?id=com.kiloo.subwaysurfers'),
('Candy Crush Saga', 7, 'Switch and match candies in this tasty puzzle adventure to progress to the next level for that sweet winning feeling.', 'candy-crush-saga/icon.jpg', 'https://www.youtube.com/watch?v=k03E262cJTM', '2012-11-14', 'King', 10.99, 3, 2, 'https://play.google.com/store/apps/details?id=com.king.candycrushsaga'),
('PUBG Mobile', 1, 'Epic battle royale action on mobile. Drop into the battleground, scavenge for weapons, and fight to be the last one standing.', 'pubg-mobile/icon.jpg', 'https://www.youtube.com/watch?v=uCd6tbUAy6o&pp=ygUTdHJhaWxlciBwdWJnIG1vYmlsZQ%3D%3D', '2018-03-19', 'Level Infinite', 35.85, 16, 1, 'https://play.google.com/store/apps/details?id=com.tencent.ig'),
('Genshin Impact', 3, 'Step into Teyvat, a vast world teeming with life and flowing with elemental energy, in this open-world action RPG.', 'genshin-impact/icon.jpg', 'https://www.youtube.com/watch?v=GTKW3x6x5ZQ', '2020-09-28', 'HoYoverse', 0, 12, 5, 'https://play.google.com/store/apps/details?id=com.miHoYo.GenshinImpact'),
('Roblox', 4, 'An ultimate virtual universe that lets you create, share experiences with friends, and be anything you can imagine.', 'roblox/icon.jpg', 'https://www.youtube.com/watch?v=_t9_xd8wNw0', '2014-07-16', 'Roblox Corporation', 0, 7, 5, 'https://play.google.com/store/apps/details?id=com.roblox.client'),
('Among Us', 1, 'A game of teamwork and betrayal in space. Play online or over local WiFi with 4-15 players as you attempt to prep your spaceship for departure.', 'among-us/icon.jpg', 'https://www.youtube.com/watch?v=NSJ4cESNQfE', '2018-06-15', 'Innersloth', 1.99, 7, 4, 'https://play.google.com/store/apps/details?id=com.innersloth.spacemafia'),
('Pokémon GO', 2, 'Join Trainers across the globe who are discovering Pokémon as they explore the world around them.', 'pokemon-go/icon.jpg', 'https://www.youtube.com/watch?v=2sj2iQyBTQs', '2016-07-06', 'Niantic', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.nianticlabs.pokemongo'),
('Call of Duty: Mobile', 1, 'Official CALL OF DUTY® designed exclusively for mobile phones. Play iconic multiplayer maps and modes anytime, anywhere.', 'call-of-duty-mobile/icon.jpg', 'https://www.youtube.com/watch?v=b4WD8emZwPs', '2019-10-01', 'Activision', 0.99, 16, 3, 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter'),
('Asphalt 9: Legends', 6, 'Tear up the asphalt in the ultimate arcade racing game with spectacular cars and gravity-defying tracks.', 'asphalt-9-legends/icon.jpg', 'https://www.youtube.com/watch?v=ot63S91Ihwk&pp=ygUSdHJhaWxlciBhc3BoYWx0IDkg', '2018-07-25', 'Gameloft', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.gameloft.android.ANMP.GloftA9HM'),
('Brawl Stars', 1, 'Fast-paced 3v3 multiplayer and battle royale made for mobile. Unlock and upgrade dozens of Brawlers with powerful super abilities.', 'brawl-stars/icon.jpg', 'https://www.youtube.com/watch?v=CaryjOdYFa0&pp=ygUTYnJhd2wgc3RhcnMgdHJhaWxlcg%3D%3D', '2018-12-12', 'Supercell', 44.5, 7, 3, 'https://play.google.com/store/apps/details?id=com.supercell.brawlstars'),
('Clash of Clans', 5, 'Join millions of players worldwide as you build your village, raise a clan, and compete in epic Clan Wars.', 'clash-of-clans/icon.jpg', 'https://www.youtube.com/watch?v=XH3Xu1-cvII&pp=ygUWdHJhaWxlciBjbGFzaCBvZiBjbGFucw%3D%3D', '2012-08-02', 'Supercell', 0, 7, 5, 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans'),
('8 Ball Pool', 6, 'The World''s #1 Pool game. Play with friends! Play with Legends. Compete for 1-on-1 or in 8 player tournaments.', '8-ball-pool/icon.jpg', 'https://www.youtube.com/watch?v=MarGQrmbPm0&pp=ygUTdHJhaWxlciA4IGJhbGwgcG9vbA%3D%3D', '2013-01-23', 'Miniclip', 0, 3, 2, 'https://play.google.com/store/apps/details?id=com.miniclip.eightballpool'),
('Mario Kart Tour', 6, 'Mario and friends go global in this new Mario Kart as they race around courses inspired by real-world cities.', 'mario-kart-tour/icon.jpg', 'https://www.youtube.com/watch?v=tl8o8EZC04o', '2019-09-25', 'Nintendo', 0, 3, 2, 'https://play.google.com/store/apps/details?id=com.nintendo.zaka'),
('League of Legends: Wild Rift', 5, 'Dive into Wild Rift: the skills-and-strategy 5v5 MOBA experience of League of Legends, now built from the ground up for mobile.', 'wild-rift/icon.jpg', 'https://www.youtube.com/watch?v=TFzkbos0oeo&pp=ygUkdHJhaWxlciBMZWFndWUgb2YgTGVnZW5kczogV2lsZCBSaWZ0', '2020-10-27', 'Riot Games', 0, 12, 4, 'https://play.google.com/store/apps/details?id=com.riotgames.league.wildrift'),
('Marvel Snap', 5, 'Assemble your MARVEL dream team from a super roster of your favorite heroes and villains in this fast-paced card battler.', 'marvel-snap/icon.jpg', 'https://www.youtube.com/watch?v=qJYBzya3uto', '2022-10-18', 'Nuverse', 0, 7, 5, 'https://play.google.com/store/apps/details?id=com.nvsgames.snap'),
('Royal Match', 7, 'Swipe colors, solve match-3 puzzles and help King Robert decorate his castle in this exciting adventure.', 'royal-match/icon.jpg', 'https://www.youtube.com/watch?v=szvcXP70-pA', '2021-02-25', 'Dream Games', 89.50, 3, 3, 'https://play.google.com/store/apps/details?id=com.dreamgames.royalmatch'),
('Monopoly GO!', 5, 'Hit GO! Roll the dice! Earn MONOPOLY money, interact with your friends, family and fellow Tycoons from around the world.', 'monopoly-go/icon.jpg', 'https://www.youtube.com/watch?v=jydh66p_49s', '2023-04-11', 'Scopely', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.scopely.monopolygo'),
('Coin Master', 5, 'Join your Facebook friends and millions of players around the world in attacks, spins and raids to build your viking village to the top.', 'coin-master/icon.jpg', 'https://www.youtube.com/watch?v=X7cDvmnBhOw&pp=ygUTdHJhaWxlciBjb2luIG1hc3RlctIHCQkiCgGHKiGM7w%3D%3D', '2010-12-11', 'Moon Active', 0, 12, 4, 'https://play.google.com/store/apps/details?id=com.moonactive.coinmaster')
;

INSERT INTO game_accessibility_options (game_id, accessibility_id) VALUES
(1, 2), (1, 4), (1, 5),
(2, 1), (2, 2), (2, 4), (2, 5),
(3, 2), (3, 4),
(4, 1), (4, 2), (4, 4), (4, 5),
(5, 2), (5, 4), (5, 5),
(6, 4), (6, 5),
(7, 2), (7, 4),
(8, 2), (8, 3), (8, 4),
(9, 2), (9, 4),
(10, 2), (10, 4), (10, 5),
(11, 2), (11, 4), (11, 5),
(12, 2), (12, 4),
(13, 4), (13, 5),
(14, 2), (14, 4),
(15, 4), (15, 5),
(16, 2), (16, 4), (16, 5),
(17, 1), (17, 2), (17, 4), (17, 5),
(18, 1), (18, 2), (18, 4), (18, 5),
(19, 1), (19, 4), (19, 5),
(20, 1), (20, 4), (20, 5)
;

INSERT INTO favourited_games (user_id, game_id) VALUES
-- User 1 Favorites (Strategy/Card Games)
(10, 1),  -- Clash Royale
(10, 4),  -- Candy Crush Saga
(10, 12), -- Brawl Stars
(10, 17), -- Marvel Snap
-- User 2 Favorites (Shooters/Competitive MOBA)
(2, 5),  -- PUBG Mobile
(2, 10), -- Call of Duty: Mobile
(2, 16), -- League of Legends: Wild Rift
-- User 3 Favorites (Casual/Social Games)
(3, 7),  -- Roblox
(3, 9),  -- Pokémon GO
(3, 19), -- Monopoly GO!
-- User 4 Favorites (Puzzle/Match-3 Games)
(4, 2),  -- Block Blast
(4, 4),  -- Candy Crush Saga
(4, 18), -- Royal Match
-- User 5 Favorites (Racing/Arcade Games)
(5, 3),  -- Subway Surfers
(5, 11), -- Asphalt 9: Legends
(5, 15), -- Mario Kart Tour
(5, 14), -- 8 Ball Pool
-- User 6 Favorites (RPG/Builder Games)
(6, 6),  -- Genshin Impact
(6, 13), -- Clash of Clans
(6, 20), -- Coin Master
-- User 7 Favorites (Action/Social Deduction)
(7, 8),  -- Among Us
(7, 10), -- Call of Duty: Mobile
(7, 16), -- League of Legends: Wild Rift
(7, 17), -- Marvel Snap
-- User 8 Favorites (Mix of Arcade/Strategy)
(8, 1),  -- Clash Royale
(8, 12), -- Brawl Stars
(8, 14), -- 8 Ball Pool
(8, 19), -- Monopoly GO!
-- User 9 Favorites (Visual/Arcade Focus)
(9, 4),  -- Candy Crush Saga
(9, 7),  -- Roblox
(9, 11), -- Asphalt 9: Legends
(9, 18) -- Royal Match
;


INSERT INTO reviews (user_id, game_id, rating, review_text) VALUES
-- Game 1: Clash Royale
(2, 1, 5, 'Amazing game with great strategy elements!'),
(3, 1, 4, 'Really fun but could use more accessibility features.'),
(4, 1, 5, 'The best competitive mobile strategy game, hands down. Quick matches are perfect for breaks.'),
(5, 1, 3, 'Fun core concept, but the pay-to-win element makes climbing ranks frustrating.'),
(6, 1, 4, 'Always fresh with new cards, but I wish the gold economy was more generous.'),
-- Game 2: Block Blast
(7, 2, 5, 'My go-to puzzle game for unwinding. Super relaxing and highly addictive!'),
(8, 2, 5, 'Simple yet brilliant. It''s great that there are no energy bars or forced ads.'),
(9, 2, 4, 'A solid block puzzle experience. My only wish is for more unique game modes.'),
(10, 2, 3, 'Good way to pass time, but it feels repetitive after a few hours.'),
-- Game 3: Subway Surfers
(2, 3, 5, 'The original endless runner! The world tour updates keep it fresh year after year.'),
(3, 3, 4, 'Great controls and bright graphics. It''s unfortunate how many mandatory ads there are now.'),
(4, 3, 5, 'Nostalgia factor is high. Perfect game to play one-handed on the bus.'),
(5, 3, 3, 'Fun, but the difficulty ramp up is too steep too quickly. Feels impossible to beat my own score.'),
-- Game 4: Candy Crush Saga
(6, 4, 4, 'Still enjoyable after all these years. Classic match-3 design.'),
(7, 4, 5, 'Perfectly designed difficulty curve! You always feel like you can beat the next level.'),
(8, 4, 3, 'The out-of-lives system forces you to wait or pay, which breaks the flow of play.'),
(9, 4, 5, 'Great for a quick, brain-teasing session. Highly recommend for puzzle fans.'),
-- Game 5: PUBG Mobile
(10, 5, 4, 'Incredible optimization for mobile devices. It runs smooth even on older phones.'),
(2, 5, 3, 'Too many cheaters and obvious bots lately. Needs better anti-cheat systems.'),
(3, 5, 5, 'The tension and squad dynamics are unmatched. A true mobile battle royale experience.'),
(4, 5, 4, 'Controls are complex but highly customizable. Takes skill to master the aiming.'),
-- Game 6: Genshin Impact
(5, 6, 5, 'The open world is massive and stunning! Best exploration I''ve had on mobile.'),
(6, 6, 4, 'Amazing story and character design, but the gacha system is heavily reliant on luck.'),
(7, 6, 5, 'Hours and hours of content for free. An incredibly generous AAA experience.'),
(8, 6, 3, 'The grinding required for high-level artifacts is truly exhausting and repetitive.'),
-- Game 7: Roblox
(9, 7, 4, 'The sheer variety of games made by users is mind-blowing. Always something new to try.'),
(10, 7, 5, 'My kids love this platform. Great for creativity and playing safely with friends.'),
(2, 7, 5, 'Runs smoothly, and the ability to jump between genres instantly is fantastic.'),
(3, 7, 3, 'The quality control on some user-created games is lacking, leading to frequent bugs.'),
-- Game 8: Among Us
(4, 8, 5, 'Hysterical fun when playing with a known group of friends. The ultimate betrayal game.'),
(5, 8, 4, 'Simple mechanics that lead to complex social dynamics. A true modern classic.'),
(6, 8, 5, 'Quick to learn, hard to master. The new roles have really spiced things up.'),
(7, 8, 2, 'Playing with randoms is a nightmare due to people disconnecting or being toxic.'),
-- Game 9: Pokémon GO
(8, 9, 4, 'Makes walking fun! Great motivation to explore my local area.'),
(9, 9, 5, 'The community days and raid events are fantastic for meeting other players.'),
(10, 9, 4, 'A solid AR game, but the constant need to be near charging makes it draining.'),
(2, 9, 3, 'Updates frequently introduce bugs, and the tracking system is often inconsistent.'),
-- Game 10: Call of Duty: Mobile
(3, 10, 5, 'The gold standard for mobile FPS. The frame rate is unbelievably smooth.'),
(4, 10, 4, 'Huge weapon variety and great map selection. They nailed the classic CoD feel.'),
(5, 10, 3, 'Too much clutter in the UI and too many seasonal items make it overwhelming for casual players.'),
(6, 10, 5, 'Highly competitive and responsive. Console quality gameplay on a phone.'),
-- Game 11: Asphalt 9: Legends
(7, 11, 5, 'Visually stunning! Looks like a console racing game running on my phone.'),
(8, 11, 4, 'The cars look fantastic, and the stunts are wild. Pure arcade fun.'),
(9, 11, 3, 'The grind for blueprints is brutal. Progress feels painfully slow without spending money.'),
(10, 11, 5, 'TouchDrive is genius for quick sessions, making it super accessible.'),
-- Game 12: Brawl Stars
(2, 12, 5, 'Fast, fun, and colorful! Perfect blend of action and objective play.'),
(3, 12, 4, 'Love the diverse cast of Brawlers. Finding your favorite is half the fun.'),
(4, 12, 5, 'Supercell balance updates are always smart. Never feels truly broken.'),
(5, 12, 3, 'Matchmaking in higher trophies can be very slow and uneven.'),
-- Game 13: Clash of Clans
(6, 13, 4, 'A legendary builder game. The depth of the base design is incredible.'),
(7, 13, 5, 'Clan Wars and Clan Games provide great long-term goals and teamwork.'),
(8, 13, 4, 'Still going strong after a decade! Regular updates keep me coming back.'),
(9, 13, 3, 'The upgrade timers become ridiculously long at higher town hall levels.'),
-- Game 14: 8 Ball Pool
(10, 14, 5, 'The physics feel incredibly realistic for a mobile pool game. Highly satisfying!'),
(2, 14, 4, 'Great for competitive play. Winning those high-stakes matches is thrilling.'),
(3, 14, 5, 'Simple to pick up and play, but there''s a real skill ceiling for aiming.'),
(4, 14, 3, 'Too many connection drops and lag issues during critical shots.'),
-- Game 15: Mario Kart Tour
(5, 15, 4, 'Classic Mario Kart tracks feel great on mobile. Lots of fun characters to unlock.'),
(6, 15, 5, 'Controls are surprisingly intuitive for a phone. The drift mechanics work well.'),
(7, 15, 4, 'Fun, but the loot box/gacha system for high-tier karts is disappointing.'),
(8, 15, 2, 'Paywall for the Gold Pass severely limits the best tracks and rewards.'),
-- Game 16: League of Legends: Wild Rift
(9, 16, 5, 'The best MOBA port I''ve ever played. Perfect framerate and gorgeous visual fidelity.'),
(10, 16, 4, 'Retains the strategic depth of League while making the controls feel native to mobile.'),
(2, 16, 5, 'Excellent for competitive players. The ranking system feels fair and rewarding.'),
(3, 16, 3, 'The learning curve is very steep for new players compared to other mobile games.'),
-- Game 17: Marvel Snap
(4, 17, 5, 'The fastest card game ever! Matches are done in literally 3 minutes or less.'),
(5, 17, 4, 'Ingenious snap mechanic that adds a layer of bluffing and risk/reward.'),
(6, 17, 5, 'Truly F2P friendly, focusing on collecting cards rather than packs.'),
(7, 17, 3, 'Sometimes the RNG locations feel like they determine the winner more than skill.'),
-- Game 18: Royal Match
(8, 18, 5, 'Highly addictive and polished match-3 game. The power-ups feel amazing to use.'),
(9, 18, 5, 'Better than Candy Crush! No energy bar means I can play for hours.'),
(10, 18, 4, 'Great visuals and frequent new content. The design challenges are fun.'),
(2, 18, 3, 'Level difficulty jumps are insane around level 1000. Clearly designed to push purchases.'),
-- Game 19: Monopoly GO!
(3, 19, 4, 'Super fun social element stealing money from friends. It''s evil, but hilarious.'),
(4, 19, 5, 'The simplicity is great. Just roll the dice and watch the board fill up!'),
(5, 19, 4, 'Perfect casual game for quick daily check-ins and collecting rewards.'),
(6, 19, 2, 'The dice reliance makes it frustratingly random, and the pop-ups are constant.'),
-- Game 20: Coin Master
(7, 20, 4, 'The village building loop combined with the slots is strangely satisfying.'),
(8, 20, 3, 'It''s a fun distraction, but raids on friends can get mean quickly!'),
(9, 20, 5, 'Excellent casual game for quick sessions. The rewards system is motivating.'),
(10, 20, 4, 'Love collecting the cards! Gives a nice completionist goal outside the village building.')
;

INSERT INTO forum_categories (name, slug, description) VALUES
('Accessibility Options', 'accessibility-options', 'Discussions about accessibility features and options.'),
('Game Genres', 'game-genres', 'Discuss different game genres and recommendations.'),
('Individual Games', 'individual-games', 'Talk about individual games, tips, and strategies.'),
('Random', 'random', 'Random chats, discuss anything you want!');

INSERT INTO forum_threads (category_id, title, description, slug, created_by, created_at, last_post_at) VALUES
(1, 'Best colorblind settings', 'Discussion about optimal colorblind settings for various games.', 'best-colorblind-settings', 2, '2025-11-26 10:00:00', '2025-11-26 10:00:00'),
(1, 'Controller remap ideas', 'Share your ideas for custom controller remaps to improve accessibility.', 'controller-remap-ideas', 3, '2025-11-25 15:30:00', '2025-11-25 15:30:00'),
(2, 'Favorite RPGs', 'Talk about your favorite role-playing games and why you love them.', 'favorite-rpgs', 4, '2025-11-24 09:45:00', '2025-11-24 09:45:00'),
(2, 'Top Puzzle Games', 'A thread to discuss the best puzzle games out there.', 'top-puzzle-games', 5, '2025-11-24 12:00:00', '2025-11-24 12:00:00'),
(3, 'Super Mario Odyssey tips', 'Tips and tricks for beating levels in Super Mario Odyssey.', 'super-mario-odyssey-tips', 6, '2025-11-23 14:20:00', '2025-11-23 14:20:00'),
(4, 'General Chat', 'A general discussion thread for anything gaming-related.', 'general-chat', 7, '2025-11-22 18:00:00', '2025-11-22 18:00:00');

INSERT INTO forum_posts (thread_id, posted_by, content, created_at) VALUES
(1, 2, 'I find high contrast mode really helps with readability.', '2025-11-26 10:00:00'),
(1, 3, 'I prefer using the red-green filter for easier differentiation.', '2025-11-26 11:15:00'),
(2, 3, 'I mapped jump to the left trigger for faster access.', '2025-11-25 15:30:00'),
(2, 4, 'I remapped crouch to the B button, much more ergonomic.', '2025-11-25 16:00:00'),
(3, 4, 'I love Genshin Impact for the exploration and story.', '2025-11-24 09:45:00'),
(3, 5, 'Final Fantasy XIV has the best community and quests.', '2025-11-24 10:30:00'),
(4, 5, 'Tetris Effect is a masterpiece for puzzle lovers.', '2025-11-24 12:00:00'),
(5, 6, 'Use capture moves strategically to beat the hardest levels.', '2025-11-23 14:20:00'),
(6, 7, 'Anyone tried the new VR games recently?', '2025-11-22 18:00:00'),
(6, 8, 'Looking forward to some community events next week!', '2025-11-22 18:30:00');

INSERT INTO user_accessibility_options (user_id, accessibility_id) VALUES 
(2, 1),
(2, 5);

INSERT INTO user_accessibility_options (user_id, accessibility_id) VALUES 
(3, 4);
