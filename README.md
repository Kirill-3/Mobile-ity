# Group 15 Accessible Games Platform

## Running the application:

1. Clone into a new directory (not OneDrive) "_git clone https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform_"
    
    a. Run "_git pull_"
    
2. Open folder in VSCode (or equivalent)

3. To Install Dependancies run 'npm install'. This should automatically install all needed dependencies

4. To run the backend Django server for API calls, open a new terminal (Ctrl+Shift+` in VSCode), run "_pip install django djangorest framework django-cors-headers_", then run "_python manage.py runserver_"
    
    a. Runs by default on _http://127.0.0.1:8000/_

5. To run the frontend React server, open a **NEW** terminal (Ctrl+Shift+` in VSCode), run "_cd frontend_", then run "_npm install @latest_", then run "_npm install react-router@latest_",  then run "_npm run dev_"
   
    a. Runs by default on _http://localhost:5173/_

6. To setup the database:

    a. First install the Database Client extension by Database Client

    b. Install Maria DB from https://mariadb.com/get-started-with-mariadb/

    c. Open in command line and run 'CREATE DATABASE accessible_games_platform;', then 'SHOW DATABASES;' to verify

    d. To connect the IDE open the Database Client on the left-hand tool bar, clicking add connection, naming it anything appropriate (e.g server or project)

    e. Select MariaDB for server type

    f. Host: 127.0.0.1  -- Port: 3306  -- Username: root  -- Password: comsc

    g. Click 'connect'
    
    h. Right click on the create connection, and click 'import SQL', selecting both 'schema.sql' and 'data.sql', or just run the code in each file individually

# Group 15 Accessible Games Platform

## Running the application:

1. Clone into a new directory (not OneDrive) "_git clone https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform_"
    
    a. Run "_git pull_"
    
2. Open folder in VSCode (or equivalent)

3. To Install Dependancies run 'npm install'. This should automatically install all needed dependencies

4. To run the backend Django server for API calls, open a new terminal (Ctrl+Shift+` in VSCode), run "_pip install django djangorest framework django-cors-headers_", then run "_python manage.py runserver_"
    
    a. Runs by default on _http://127.0.0.1:8000/_

5. To run the frontend React server, open a **NEW** terminal (Ctrl+Shift+` in VSCode), run "_cd frontend_", then run "_npm install @latest_", then run "_npm install react-router@latest_",  then run "_npm run dev_"
   
    a. Runs by default on _http://localhost:5173/_

6. To setup the database:
    a. First install the Database Client extension by Database Client
    b. Install Maria DB from https://mariadb.com/get-started-with-mariadb/
    c. Open in command line and run 'CREATE DATABASE accessible_games_platform;', then 'SHOW DATABASES;' to verify
    d. To connect the IDE open the Database Client on the left-hand tool bar, clicking add connection, naming it anything appropriate (e.g server or project)
    e. Select MariaDB for server type
    f. Host: 127.0.0.1  -- Port: 3306  -- Username: root  -- Password: comsc
    g. Click 'connect'
    h. Right click on the create connection, and click 'import SQL', selecting both 'schema.sql' and 'data.sql', or just run the code in each file individually


## Backend

**Django**


What is Django?


A free and open-source, high-level Python web framework that follows the model-template-views architectural pattern (Wikipedia Contributors, 2025).
The framework emphasises reusability, less code, rapid development and the DRY principle as introduced by Hunt and Thomas (1999) (Wikipedia Contributors, 2025).

Why have we chosen Django?


Django is industry standard and the most popular Python backend framework, with 74% of all Pycharm developers using the framework more than alternatives such as Flask (Letusheva, 2024).
Django and React are very compatible together, as they provide a complete decoupling of the frontend from the backend, enforcing the principle of separation of concerns as mentioned by Dijkstra (1974) (Marketing Agency Cardiff, 2025).
The Django backend and React app can handle data very efficiently through APIs, providing fast page loads as a result of less bandwidth and less burdened servers, particularly important as the platform scales (Marketing Agency Cardiff, 2025)


References:

Dijkstra, E.W. (1974) E.W. Dijkstra Archive: On the role of scientific thought . Available at: https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html (Accessed: November 4, 2025).


Hunt, A. and Thomas, D. (2019) “The Pragmatic Programmer: your journey to mastery, 20th Anniversary Edition, 2nd Edition,” in The Pragmatic Programmer. 2nd edn. Available at: https://learning.oreilly.com/library/view/the-pragmatic-programmer/9780135956977/f_0027.xhtml#dry (Accessed: November 4, 2025).


Letusheva, V. (2024) The State of Django 2024 | The PyCharm Blog. Available at: https://blog.jetbrains.com/pycharm/2024/06/the-state-of-django/ (Accessed: November 4, 2025).


Marketing Agency Cardiff (2025) Why Django and React Are a Perfect Match for Web Development. Available at: https://marketingagencycardiff.co.uk/2025/07/22/why-use-django-and-react-together-for-web-development/ (Accessed: November 4, 2025).


Wikipedia Contributors (2025) Django (web framework) - Wikipedia. Available at: https://en.wikipedia.org/wiki/Django_(web_framework) (Accessed: November 4, 2025)

## Frontend

**React**


What is React?


React is a JavaScript library for building user interfaces on the web. React is a declarative, component based library that allows developers to build reusable UI components and It follows the Virtual DOM (Document Object Model) approach, which optimises rendering performance by minimising DOM updates. Notable companies leveraging React include Facebook, Instagram, Netflix, Airbnb, and The New York Times, all of which prioritise exceptional user experiences to drive their success.

Key advantages of using react:


High performance and speed; Reacts virtual DOM technology reduces re-rendering and improves user experiences, its best used for social media platforms that need constant updates. In our case this can be the community page the client has previously mentioned.
Component reusability; React allows for one component that can be used throughout meaning one  for example. This makes it maintainable, modular and most importantly scalable.
Security; React has private routes (or protected routes) that enables personal with the right amount of authority to go on to webpages separating users pages from admins pages (separation of concerns). Coupled with other features such as authentication states and token handling, React on itself makes for a secure site, before even adding HTTPS, CSRF protection and secure cookie storage.

References:


GeeksforGeeks (2024). What is React? [online] GeeksforGeeks. Available at: https://www.geeksforgeeks.org/reactjs/what-is-react/.


Wieruch, R. (n.d.). React Router 6: Private Routes (alias Protected Routes). [online] www.robinwieruch.de. Available at: https://www.robinwieruch.de/react-router-private-routes/.


Anon, (2024). Why Use React for Web Development: The Benefits of the React Framework. [online] Available at: https://fullscale.io/blog/why-use-react-for-web-development/.


BPP Learning Media (2014). ACCA Essentials P3 Business Analysis Passcards 2014. BPP Learning Media.

## Database

**MariaDB**


What is MariaDB?


MariaDB is an open-source relational database that uses SQL to store and manage structured data. It is a high-performance, secure replacement for MySQL and is widely used in production web applications.

Why MariaDB?


- Fast and reliable for browsing, searching, and storing game data
- Strong data integrity using relationships, constraints, and cascading deletes
- Secure by design with user roles and permission controls
- Works seamlessly with Django ORM, reducing SQL injection risks
- Familiar technology, allowing faster development with fewer setup issues


## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
