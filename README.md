# Group 15 Accessible Games Platform

## Running the application:

1. Clone into a new directory (not OneDrive) "_git clone https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform_"
    
    a. Run "_git pull_"
    
2. Open folder in VSCode (or equivalent)

3. To Install Dependancies run 'npm install'. You will also need the following dependencies:

    a. npm install axios
    b. npm install react-slideshow-image
    c. npm install lucide-react
    d. npm install react-speech-recognition
    e. If you get an error asking if you have installed mysql client, run 'pip install mysqlclient' to install.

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


7. Running tests:

    a. Run command 'npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom'

    b. For frontend React tests, change directory into frontend, and run 'npm run test'.

    c. For backend Django tests, in the project root, run 'python manage.py test'.


## Additional Resources

- Additional resources and onboarding information are located on our group's wiki.

Wiki links
- [Accessibility Checklist](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Accessibility-Checklist)
- [C4 Model Architecture Diagrams](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/C4-Model-Architecture-Diagrams)
- [Code Of Conduct](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Code-Of-Conduct)
- [Compile Instructions](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Compile-Instructions)
- [Database Setup Details](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Database-Setup-Details)
- [Problem Definition](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Problem-Definition)
    -[Requirements](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Problem-Definition/Requirements)
- Tech stack
    -[Backend](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Tech-Stack/Backend)
    -[Frontend](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Tech-Stack/Frontend)
    -[Learning Resources](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Tech-Stack/Learning-Resources)
- [Working Agreement](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/wikis/Working-Agreement)
## Assumptions During Design and Development

1. Game data, including icons, is stored on the local file system within our repository, assuming local storage is sufficient.

2. _RegisterView_ in _views.py_ does not include email verification, allowing use of invalid emails and assuming users can register without confirming their email.

3. The _Speech_ component assumes users have browsers that support the Web Speech API and have granted constant microphone permissions.

4. Endpoints such as _backend/api/user/profile/?user_id=X_ pass user ID's in URLs/POST requests, assuming no security risk from exposes user IDs or threat of XSS.

5. Our web application contains no rate limiting, assuming no security risk from DDoS attacks.

6. We assume React's default rendering is accessible enough for screen readers without the addition of ARIA attributes or specialised accessibility libraries.

7. No CI/CD Pipeline assuming manual testing and deployment.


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