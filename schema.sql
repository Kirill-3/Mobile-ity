IF EXISTS DROP DATABASE accessible_games_platform;
IF NOT EXISTS CREATE DATABASE accessible_games_platform;
USE accessible_games_platform;


CREATE TABLE users ( -- Stores all user information
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE CHECK (email LIKE '%_@_%._%'),
    password_hash VARCHAR(255) NOT NULL,
    date_joined DATETIME DEFAULT CURRENT_TIMESTAMP,
    admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE genres ( -- Stores all game genres
    genre_id INT AUTO_INCREMENT PRIMARY KEY,
    genre_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE accessibility_options ( -- Stores all five accessibility options
    accessibility_id INT AUTO_INCREMENT PRIMARY KEY,
    accessibility_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE games ( -- Stores all game information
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
    general_rating DECIMAL(2, 1) DEFAULT 0 CHECK (general_rating >=0 AND general_rating <=5), -- average rating from all reviews (0.0 to 5.0)
    review_count INT DEFAULT 0, -- to allow easy average rating calculation, without having to count all the reiviews each time
    accessibility_rating TINYINT CHECK (accessibility_rating >= 0 AND accessibility_rating <= 5),
    game_url VARCHAR(255),
    FOREIGN KEY (genre_id) REFERENCES genres(genre_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE favourited_games ( -- Joins each user to their favourited games
    user_id INT,
    game_id INT,
    PRIMARY KEY (user_id, game_id), -- Composite PK
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);


CREATE TABLE game_accessibility_options ( -- Joins each game to its accessibility features
    game_id INT,
    accessibility_id INT,
    PRIMARY KEY (game_id, accessibility_id), -- Composite PK
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE,
    FOREIGN KEY (accessibility_id) REFERENCES accessibility_options(accessibility_id) ON DELETE CASCADE ON UPDATE CASCADE
);


CREATE TABLE reviews ( -- Stores all reviews for games
    review_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    game_id INT,
    rating TINYINT NOT NULL CHECK (rating IN (0, 1, 2, 3, 4, 5)),
    review_text TEXT,
    review_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE ON UPDATE CASCADE
);


-- CREATE VIEW view_game_details AS
-- SELECT 
--     g.id,
--     g.title,
--     gen.genre_name as genre,
--     g.description,
--     g.icon_url,
--     g.trailer_url,
--     g.release_date,
--     g.developer,
--     g.price,
--     g.age_rating,
--     g.general_rating,
--     g.review_count,
--     g.accessibility_rating,
--     g.game_url,
-- -- GROUP_CONCAT(opt.accessibility_name SEPARATOR ', ') AS accessibility_features
--     IF EXISTS opt.accessibility_name[1] AS accessibility_feature1,
--     IF EXISTS opt.accessibility_name[2] AS accessibility_feature2,
--     IF EXISTS opt.accessibility_name[3] AS accessibility_feature3,
--     IF EXISTS opt.accessibility_name[4] AS accessibility_feature4,
--     IF EXISTS opt.accessibility_name[5] AS accessibility_feature5,

-- FROM games g
-- LEFT JOIN genres gen ON g.genre_id = gen.genre_id
-- LEFT JOIN game_accessibility_options link ON g.id = link.game_id
-- LEFT JOIN accessibility_options opt ON link.accessibility_id = opt.accessibility_id
-- GROUP BY g.id;

-- -- CREATE VIEW view_game_accessibility_options AS

-- SELECT * FROM view_game_details WHERE id = 1;


DELIMITER //
-- When reveiw is added, update the game's general ratings
CREATE TRIGGER add_game_rating
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET 
        review_count = review_count + 1, -- increment review count
        general_rating = ((general_rating * (review_count - 1)) + NEW.rating) / review_count
        -- Gets total review score by multiplying current average by number of reviews - 1 (to exclude new review)
        -- Then adds new review score and divides by new number of reviews
    WHERE id = NEW.game_id;
END;

CREATE TRIGGER update_game_rating
AFTER UPDATE ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET
        general_rating = ((general_rating * review_count) - OLD.rating + NEW.rating) / review_count
        -- Gets total review score by multiplying current average by number of reviews
        -- Then subtracts old review score and adds new review score, dividing by same number of reviews
    WHERE id = NEW.game_id;
END;

CREATE TRIGGER delete_game_rating
AFTER DELETE ON reviews
FOR EACH ROW
BEGIN
    UPDATE games
    SET 
        review_count = review_count - 1, -- decrement review count
        general_rating = CASE 
            WHEN review_count = 0 THEN 0 -- if no reviews left, set rating to 0
            ELSE ((general_rating * (review_count + 1)) - OLD.rating) / review_count
            -- Gets total review score by multiplying current average by number of reviews + 1 (to include deleted review)
            -- Then subtracts deleted review score and divides by new number of reviews
        END
    WHERE id = OLD.game_id;
END;



