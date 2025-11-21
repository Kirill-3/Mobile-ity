USE accessible_games_platform;

INSERT INTO accessibility_options (accessibility_name) VALUES
('Learning Disabilities'),
('Blindness, Low Vision and Colour Blindness'),
('Speech Disabilities'),
('Hearing Imparments'),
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
('user1', 'user@gmail.com', 'hashed_password_here', FALSE),
('user2', 'user2@gmail.com', 'hashed_password_here', FALSE);

INSERT INTO games (title, genre_id, description, icon_url, trailer_url, release_date, developer, price, age_rating, accessibility_rating, game_url) VALUES
('Clash Royale', 5, 'Battle to defend your tower in the real-time multiplayer PvP card strategy game.', 'backend\game-data\clash-royal\icon.jpg', 'https://www.youtube.com/watch?v=1RC1yxqTTd8&pp=ygUUY2xhc2ggcm95YWxlIHRyYWlsZXI%3D', '2016-03-02', 'Supercell', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.supercell.clashroyale'),
('Block Blast', 7, "Enter the world of Block Blast, where every move challenges your strategy and rewards you with satisfying bursts of blocks. Whether you're seeking a relaxing break or a way to sharpen your mind, Block Blast offers an engaging puzzle experience that's easy to enjoy and hard to put down.", 'backend\game-data\block-blast\icon.jpg', 'https://www.youtube.com/watch?v=dSwNzquBLcA', '2022-04-03', 'Hungry Studio', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.block.juggle'),
('Subway Surfers', 1, 'Dash as fast as you can through the subway and dodge the oncoming trains in this endless runner phenomenon.', 'backend\game-data\subway-surfers\icon.jpg', 'https://www.youtube.com/watch?v=tYysQOHTimo', '2012-05-24', 'SYBO Games', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.kiloo.subwaysurfers'),
('Candy Crush Saga', 7, 'Switch and match candies in this tasty puzzle adventure to progress to the next level for that sweet winning feeling.', 'backend\game-data\candy-crush-saga\icon.jpg', 'https://www.youtube.com/watch?v=k03E262cJTM', '2012-11-14', 'King', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.king.candycrushsaga'),
('PUBG Mobile', 1, 'Epic battle royale action on mobile. Drop into the battleground, scavenge for weapons, and fight to be the last one standing.', 'backend\game-data\pubg-mobile\icon.jpg', 'https://www.youtube.com/watch?v=uCd6t7_qJ0g', '2018-03-19', 'Level Infinite', 0, 16, 4, 'https://play.google.com/store/apps/details?id=com.tencent.ig'),
('Genshin Impact', 3, 'Step into Teyvat, a vast world teeming with life and flowing with elemental energy, in this open-world action RPG.', 'backend\game-data\genshin-impact\icon.jpg', 'https://www.youtube.com/watch?v=GTKW3x6x5ZQ', '2020-09-28', 'HoYoverse', 0, 12, 4, 'https://play.google.com/store/apps/details?id=com.miHoYo.GenshinImpact'),
('Roblox', 4, 'An ultimate virtual universe that lets you create, share experiences with friends, and be anything you can imagine.', 'backend\game-data\roblox\icon.jpg', 'https://www.youtube.com/watch?v=_t9_xd8wNw0', '2014-07-16', 'Roblox Corporation', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.roblox.client'),
('Among Us', 1, 'A game of teamwork and betrayal in space. Play online or over local WiFi with 4-15 players as you attempt to prep your spaceship for departure.', 'backend\game-data\among-us\icon.jpg', 'https://www.youtube.com/watch?v=NSJ4cESNQfE', '2018-06-15', 'Innersloth', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.innersloth.spacemafia'),
('Pokémon GO', 2, 'Join Trainers across the globe who are discovering Pokémon as they explore the world around them.', 'backend\game-data\pokemon-go\icon.jpg', 'https://www.youtube.com/watch?v=2sj2iQyBTQs', '2016-07-06', 'Niantic', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.nianticlabs.pokemongo'),
('Call of Duty: Mobile', 1, 'Official CALL OF DUTY® designed exclusively for mobile phones. Play iconic multiplayer maps and modes anytime, anywhere.', 'backend\game-data\call-of-duty-mobile\icon.jpg', 'https://www.youtube.com/watch?v=b4WD8emZwPs', '2019-10-01', 'Activision', 0, 16, 4, 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter'),
('Asphalt 9: Legends', 6, 'Tear up the asphalt in the ultimate arcade racing game with spectacular cars and gravity-defying tracks.', 'backend\game-data\asphalt-9-legends\icon.jpg', 'https://www.youtube.com/watch?v=otG3l6-nFkU', '2018-07-25', 'Gameloft', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.gameloft.android.ANMP.GloftA9HM'),
('Brawl Stars', 1, 'Fast-paced 3v3 multiplayer and battle royale made for mobile. Unlock and upgrade dozens of Brawlers with powerful super abilities.', 'backend\game-data\brawl-stars\icon.jpg', 'https://www.youtube.com/watch?v=CaryjO-7-54', '2018-12-12', 'Supercell', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.supercell.brawlstars'),
('Clash of Clans', 5, 'Join millions of players worldwide as you build your village, raise a clan, and compete in epic Clan Wars.', 'backend\game-data\clash-of-clans\icon.jpg', 'https://www.youtube.com/watch?v=YSdJtNen-EA', '2012-08-02', 'Supercell', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.supercell.clashofclans'),
('8 Ball Pool', 6, 'The World\'s #1 Pool game. Play with friends! Play with Legends. Compete for 1-on-1 or in 8 player tournaments.', 'backend\game-data\8-ball-pool\icon.jpg', 'https://www.youtube.com/watch?v=OzjV3S3q86E', '2013-01-23', 'Miniclip', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.miniclip.eightballpool'),
('Mario Kart Tour', 6, 'Mario and friends go global in this new Mario Kart as they race around courses inspired by real-world cities.', 'backend\game-data\mario-kart-tour\icon.jpg', 'https://www.youtube.com/watch?v=tl8o8EZC04o', '2019-09-25', 'Nintendo', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.nintendo.zaka'),
('League of Legends: Wild Rift', 5, 'Dive into Wild Rift: the skills-and-strategy 5v5 MOBA experience of League of Legends, now built from the ground up for mobile.', 'backend\game-data\wild-rift\icon.jpg', 'https://www.youtube.com/watch?v=5vF5cK5Q9cY', '2020-10-27', 'Riot Games', 0, 12, 4, 'https://play.google.com/store/apps/details?id=com.riotgames.league.wildrift'),
('Marvel Snap', 5, 'Assemble your MARVEL dream team from a super roster of your favorite heroes and villains in this fast-paced card battler.', 'backend\game-data\marvel-snap\icon.jpg', 'https://www.youtube.com/watch?v=qJYBzya3uto', '2022-10-18', 'Nuverse', 0, 7, 4, 'https://play.google.com/store/apps/details?id=com.nvsgames.snap'),
('Royal Match', 7, 'Swipe colors, solve match-3 puzzles and help King Robert decorate his castle in this exciting adventure.', 'backend\game-data\royal-match\icon.jpg', 'https://www.youtube.com/watch?v=4p832e2qX7Y', '2021-02-25', 'Dream Games', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.dreamgames.royalmatch'),
('Monopoly GO!', 5, 'Hit GO! Roll the dice! Earn MONOPOLY money, interact with your friends, family and fellow Tycoons from around the world.', 'backend\game-data\monopoly-go\icon.jpg', 'https://www.youtube.com/watch?v=jydh66p_49s', '2023-04-11', 'Scopely', 0, 3, 4, 'https://play.google.com/store/apps/details?id=com.scopely.monopolygo'),
('Coin Master', 5, 'Join your Facebook friends and millions of players around the world in attacks, spins and raids to build your viking village to the top.', 'backend\game-data\coin-master\icon.jpg', 'https://www.youtube.com/watch?v=h45rZ2Sg1EU', '2010-12-11', 'Moon Active', 0, 12, 4, 'https://play.google.com/store/apps/details?id=com.moonactive.coinmaster');
;


INSERT INTO game_accessibility_options (game_id, accessibility_id) VALUES
(1, 3),
(1, 4),
(1, 5)
;

INSERT INTO favourited_games (user_id, game_id) VALUES
(2, 1),
(3, 1)
;

INSERT INTO reviews (user_id, game_id, rating, review_text) VALUES
(2, 1, 5, 'Amazing game with great strategy elements!'),
(3, 1, 4, 'Really fun but could use more accessibility features.');