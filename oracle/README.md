

\# UNLOOP – Oracle Database



\## Overview

UNLOOP uses Oracle Database to store user accounts, product investigations, exposure history, and user purchasing decisions.



\## Database Tables



\### 1. USERS

Stores registered user information.

\- user\_id – Primary key

\- email – Unique email address

\- username – User's display name

\- password\_hash – Hashed password

\- created\_at – Account creation time

\- is\_active – Account status



\### 2. INVESTIGATIONS

Stores product and advertising investigations.

\- investigation\_id – Primary key

\- user\_id – Foreign key referencing USERS

\- product\_name – Product name

\- product\_url – Product URL

\- claim\_text – Product or advertising claim

\- status – Investigation status

\- created\_at – Submission time



\### 3. EXPOSURE\_DIARY

Maintains a user's exposure history.

\- diary\_id – Primary key

\- user\_id – Foreign key referencing USERS

\- exposure\_type – Type of exposure

\- description – Exposure details

\- source\_url – Source URL

\- recorded\_at – Record creation time



\### 4. USER\_DECISIONS

Stores user decisions after investigations.

\- decision\_id – Primary key

\- user\_id – Foreign key referencing USERS

\- investigation\_id – Foreign key referencing INVESTIGATIONS

\- decision – Purchase decision

\- reflection – User reflection

\- decided\_at – Decision timestamp



\## Relationships

\- One user can have multiple investigations.

\- One user can have multiple exposure diary entries.

\- One user can have multiple decisions.

\- One investigation can have multiple user decisions.



\## Security

\- Passwords are stored as secure password hashes, never as plaintext.

\- Foreign keys maintain relationships between records.

\- Check constraints restrict invalid status and decision values.

\- Database credentials are maintained in environment variables.



\## Schema File

The SQL table definitions are maintained in `schema.sql`.



\## Implementation Status

The schema has been drafted and reviewed. Actual table creation and database connectivity require an Oracle Database instance and execution of `schema.sql`.



