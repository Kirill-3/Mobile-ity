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
Why React?
Key advantages of using react:

High performance and speed; Reacts virtual DOM technology reduces re-rendering and improves user experiences, its best used for social media platforms that need constant updates. In our case this can be the community page the client has previously mentioned.
Component reusability; React allows for one component that can be used throughout meaning one  for example. This makes it maintainable, modular and most importantly scalable.
Security; React has private routes (or protected routes) that enables personal with the right amount of authority to go on to webpages separating users pages from admins pages (separation of concerns). Coupled with other features such as authentication states and token handling, React on itself makes for a secure site, before even adding HTTPS, CSRF protection and secure cookie storage.

References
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


## Getting started

To make it easy for you to get started with GitLab, here's a list of recommended next steps.

Already a pro? Just edit this README.md and make it your own. Want to make it easy? [Use the template at the bottom](#editing-this-readme)!

## Add your files

- [ ] [Create](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#create-a-file) or [upload](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#upload-a-file) files
- [ ] [Add files using the command line](https://docs.gitlab.com/topics/git/add_files/#add-files-to-a-git-repository) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform.git
git branch -M main
git push -uf origin main
```

## Integrate with your tools

- [ ] [Set up project integrations](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/settings/integrations)

## Collaborate with your team

- [ ] [Invite team members and collaborators](https://docs.gitlab.com/ee/user/project/members/)
- [ ] [Create a new merge request](https://docs.gitlab.com/ee/user/project/merge_requests/creating_merge_requests.html)
- [ ] [Automatically close issues from merge requests](https://docs.gitlab.com/ee/user/project/issues/managing_issues.html#closing-issues-automatically)
- [ ] [Enable merge request approvals](https://docs.gitlab.com/ee/user/project/merge_requests/approvals/)
- [ ] [Set auto-merge](https://docs.gitlab.com/user/project/merge_requests/auto_merge/)

## Test and Deploy

Use the built-in continuous integration in GitLab.

- [ ] [Get started with GitLab CI/CD](https://docs.gitlab.com/ee/ci/quick_start/)
- [ ] [Analyze your code for known vulnerabilities with Static Application Security Testing (SAST)](https://docs.gitlab.com/ee/user/application_security/sast/)
- [ ] [Deploy to Kubernetes, Amazon EC2, or Amazon ECS using Auto Deploy](https://docs.gitlab.com/ee/topics/autodevops/requirements.html)
- [ ] [Use pull-based deployments for improved Kubernetes management](https://docs.gitlab.com/ee/user/clusters/agent/)
- [ ] [Set up protected environments](https://docs.gitlab.com/ee/ci/environments/protected_environments.html)

***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.


## Getting started

To make it easy for you to get started with GitLab, here's a list of recommended next steps.

Already a pro? Just edit this README.md and make it your own. Want to make it easy? [Use the template at the bottom](#editing-this-readme)!

## Add your files

- [ ] [Create](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#create-a-file) or [upload](https://docs.gitlab.com/ee/user/project/repository/web_editor.html#upload-a-file) files
- [ ] [Add files using the command line](https://docs.gitlab.com/topics/git/add_files/#add-files-to-a-git-repository) or push an existing Git repository with the following command:

```
cd existing_repo
git remote add origin https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform.git
git branch -M main
git push -uf origin main
```

## Integrate with your tools

- [ ] [Set up project integrations](https://git.cardiff.ac.uk/c23024404/group-15-accessible-games-platform/-/settings/integrations)

## Collaborate with your team

- [ ] [Invite team members and collaborators](https://docs.gitlab.com/ee/user/project/members/)
- [ ] [Create a new merge request](https://docs.gitlab.com/ee/user/project/merge_requests/creating_merge_requests.html)
- [ ] [Automatically close issues from merge requests](https://docs.gitlab.com/ee/user/project/issues/managing_issues.html#closing-issues-automatically)
- [ ] [Enable merge request approvals](https://docs.gitlab.com/ee/user/project/merge_requests/approvals/)
- [ ] [Set auto-merge](https://docs.gitlab.com/user/project/merge_requests/auto_merge/)

## Test and Deploy

Use the built-in continuous integration in GitLab.

- [ ] [Get started with GitLab CI/CD](https://docs.gitlab.com/ee/ci/quick_start/)
- [ ] [Analyze your code for known vulnerabilities with Static Application Security Testing (SAST)](https://docs.gitlab.com/ee/user/application_security/sast/)
- [ ] [Deploy to Kubernetes, Amazon EC2, or Amazon ECS using Auto Deploy](https://docs.gitlab.com/ee/topics/autodevops/requirements.html)
- [ ] [Use pull-based deployments for improved Kubernetes management](https://docs.gitlab.com/ee/user/clusters/agent/)
- [ ] [Set up protected environments](https://docs.gitlab.com/ee/ci/environments/protected_environments.html)

***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
