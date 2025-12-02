DROP DATABASE IF EXISTS accessible_games_platform;
CREATE DATABASE IF NOT EXISTS accessible_games_platform;
USE accessible_games_platform;


CREATE TABLE IF NOT EXISTS users ( -- Stores all user information
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE CHECK (email LIKE '%_@_%._%'),
    password_hash VARCHAR(255) NOT NULL,
    date_joined DATETIME DEFAULT CURRENT_TIMESTAMP,
    admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS genres ( -- Stores all game genres
    genre_id INT AUTO_INCREMENT PRIMARY KEY,
    genre_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS accessibility_options ( -- Stores all five accessibility options
    accessibility_id INT AUTO_INCREMENT PRIMARY KEY,
    accessibility_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS games ( -- Stores all game information
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    genre_id INT,
    description TEXT NOT NULL,
    icon_url VARCHAR(255),
    trailer_url VARCHAR(255), -- URL to YouTube video to imbed
    release_date DATE,
    developer VARCHAR(50),
    price DECIMAL(6, 2) UNSIGNED NOT NULL DEFAULT 0.00,
    age_rating TINYINT NOT NULL CHECK (age_rating IN (3, 7, 12, 16, 18)),
    accessibility_rating DECIMAL(3, 2) DEFAULT 0 CHECK (accessibility_rating >=0 AND accessibility_rating <=5), -- average rating from all reviews (0.0 to 5.0)
    review_count INT DEFAULT 0, -- to allow easy average rating calculation, without having to count all the reiviews each time
    game_url VARCHAR(255),
    popularity INT DEFAULT 0,
    FOREIGN KEY (genre_id) REFERENCES genres(genre_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS favourited_games ( -- Joins each user to their favourited games
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    game_id INT NOT NULL,
    UNIQUE KEY unique_user_game (user_id, game_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_accessibility_options ( -- Joins each game to its accessibility features
    game_id INT,
    accessibility_id INT,
    PRIMARY KEY (game_id, accessibility_id), -- Composite PK
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (accessibility_id) REFERENCES accessibility_options(accessibility_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS reviews ( -- Stores all reviews for games
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    game_id INT,
    rating TINYINT NOT NULL CHECK (rating IN (0, 1, 2, 3, 4, 5)),
    review_text TEXT,
    review_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE
);


CREATE TABLE IF NOT EXISTS forum_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS forum_threads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    created_by INT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_post_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES forum_categories(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS forum_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    thread_id INT NOT NULL,
    posted_by INT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME,
    FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
    FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Table to track game clicks for popularity - logs session id so no duplicate counts
CREATE TABLE games_details_gameclicktracker (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_key VARCHAR(40),
    game_id INT NOT NULL,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_accessibility_options (
    user_id INT,
    accessibility_id INT,
    PRIMARY KEY (user_id, accessibility_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (accessibility_id) REFERENCES accessibility_options(accessibility_id) ON DELETE CASCADE
);

CREATE VIEW view_game_accessibility_option AS
SELECT 
    g.id,
    GROUP_CONCAT(opt.accessibility_name SEPARATOR '*') AS accessibility_features
FROM games g
LEFT JOIN genres gen ON g.genre_id = gen.genre_id
LEFT JOIN game_accessibility_options link ON g.id = link.game_id
LEFT JOIN accessibility_options opt ON link.accessibility_id = opt.accessibility_id
GROUP BY g.id;

CREATE VIEW view_favourite_games AS
SELECT 
    u.id AS user_id,
    GROUP_CONCAT(g.title SEPARATOR '*') AS favourite_games
FROM users u
LEFT JOIN favourited_games fg ON u.id = fg.user_id
LEFT JOIN games g ON fg.game_id = g.id
GROUP BY u.id;


DELIMITER //
-- When reveiw is added, update the game's ratings
CREATE TRIGGER IF NOT EXISTS add_game_rating
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET 
        review_count = review_count + 1, -- increment review count
        accessibility_rating = ((accessibility_rating * (review_count - 1)) + NEW.rating) / review_count
        -- Gets total review score by multiplying current average by number of reviews - 1 (to exclude new review)
        -- Then adds new review score and divides by new number of reviews
    WHERE id = NEW.game_id;
END//

CREATE TRIGGER update_game_rating
AFTER UPDATE ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET
        accessibility_rating = ((accessibility_rating * review_count) - OLD.rating + NEW.rating) / review_count
        -- Gets total review score by multiplying current average by number of reviews
        -- Then subtracts old review score and adds new review score, dividing by same number of reviews
    WHERE id = NEW.game_id;
END//

CREATE TRIGGER delete_game_rating
AFTER DELETE ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET 
        review_count = review_count - 1, -- decrement review count
        accessibility_rating = CASE 
            WHEN review_count = 0 THEN 0 -- if no reviews left, set rating to 0
            ELSE ((accessibility_rating * (review_count + 1)) - OLD.rating) / review_count
            -- Gets total review score by multiplying current average by number of reviews + 1 (to include deleted review)
            -- Then subtracts deleted review score and divides by new number of reviews
        END
    WHERE id = OLD.game_id;
END//

CREATE TRIGGER update_last_post
AFTER INSERT ON forum_posts
FOR EACH ROW
BEGIN
    UPDATE forum_threads
    SET last_post_at = NEW.created_at
    WHERE id = NEW.thread_id;
END//


DELIMITER ;



