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
('user1', 'user@gmail.com', 'hashed_password_here', FALSE),
('user2', 'user2@gmail.com', 'hashed_password_here', FALSE);

INSERT INTO games (title, genre_id, description, icon_url, trailer_url, release_date, developer, age_rating, accessibility_rating, game_url) VALUES
('Clash Royale', 5, 'Battle to defend your tower in the real-time multiplayer PvP card strategy game.', 'backend\game-data\clash-royal\icon.jpg', 'https://www.youtube.com/watch?v=1RC1yxqTTd8&pp=ygUUY2xhc2ggcm95YWxlIHRyYWlsZXI%3D', '2016-03-02', 'Supercell', 7, 4, 'https://play.google.com/store/apps/details?id=com.supercell.clashroyale')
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