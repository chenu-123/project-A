import pyscraperLog
import pyscraperSettings
import mysql.connector
from datetime import date, datetime
from flask import Flask, jsonify
import uuid

# Initialize Flask app
app = Flask(__name__)

class Database():
    # Initialize database connection using global defaults passed on program start.
    def __init__(self):
        try:
            self.db = mysql.connector.connect(
                host=pyscraperSettings.DBADR,
                user=pyscraperSettings.DBUSR,
                password=pyscraperSettings.DBPWD,
                database=pyscraperSettings.DBNME
            )
            self.cursor = self.db.cursor()
        except Exception as e:
            pyscraperLog.TaskLog(f"Database connection failed: {str(e)}", error=True, fatal=True)

    # Get a database object, insert it into the database and return the UUID.
    def Create(self, dbobj):
        try:
            self.cursor.execute(dbobj.Create())
            self.db.commit()
            select = dbobj.Find()
            select = select[:-1] + " ORDER BY date DESC;"
            return self.Get(select)
        except Exception as e:
            print(f"Create error: {e}")
            return None

    # Get a singular item based on one or more search terms which must match exactly.
    def Get(self, select):
        try:
            self.cursor.execute(select)
            return self.cursor.fetchone()
        except Exception as e:
            print(f"Get error: {e}")
            return None

    # Search for items with matching characters.
    def Search(self, select):
        try:
            select = select.replace("=","LIKE")
            select = select.replace("' ","%' ")
            select = select.replace("';","%';")
            select = select.replace(" '"," '%")
            self.cursor.execute(select)
            return self.cursor.fetchmany(10)
        except:
            return None

    def Delete(self, dbtype, uuid):
        try:
            self.cursor.execute(f"DELETE FROM {dbtype} WHERE uuid = '{uuid}';")
            self.db.commit()
        except:
            pyscraperLog.TaskLog("The object could not be deleted correctly.", error=True)
            pass

    # Authenticate user, returning a new session token if successful.
    def Auth(self, dbobj):
        try:
            user_data = self.Get(dbobj.Find())
            if user_data:
                uuid = user_data[0]
                session = self.Create(UserSession(useruuid=uuid))
                if session:
                    return session[0]  # Return session UUID
            return None
        except Exception as e:
            print(f"Auth error: {e}")
            return None

# Create an object parent to share similar functions for each database type.
class dbObject():
    def __init__(self):
        self.dbType = ""

    # Dummy function to be implemented by child objects.
    def Create(self):
        raise NotImplementedError

    # Return all set values as a select statement.
    def Find(self):
        select = f"SELECT * FROM {self.dbType} WHERE"
        values = vars(self)
        for key,value in values.items():
            if (value != "" and value != None and key != "dbType"):
                select = select + f" {key} = '{value}' AND"
        return select[:-4] + ";"

# User database object.
class User(dbObject):
    def __init__(self, uuid="", date="", disabled=None, username="", password="", email="", firstname="", lastname="", admin="" ):
        self.uuid = uuid
        self.date = date
        self.disabled = disabled
        self.username = username
        self.password = password
        self.email = email
        self.firstname = firstname
        self.lastname = lastname
        self.admin = admin
        self.dbType = "users"

    def Create(self):
        return f"INSERT INTO users (uuid, username, password, email, firstname, lastname, admin) VALUES ('{str(uuid.uuid4())}', '{self.username}', '{self.password}', '{self.email}', '{self.firstname}', '{self.lastname}', '{self.admin}');"

# UserData database object.
class UserData(dbObject):
    def __init__(self, uuid="", date="", disabled=None, useruuid = "", datatype = "", message = ""):
        self.uuid = uuid
        self.date = date
        self.disabled = disabled
        self.useruuid = useruuid
        self.datatype = datatype
        self.message = message
        self.dbType = "userdata"

    def Create(self):
        return f"INSERT INTO userdata (uuid, useruuid, datatype, message) VALUES ('{str(uuid.uuid4())}', '{self.useruuid}', '{self.datatype}', '{self.message}');"

# UserSession database object.
class UserSession(dbObject):
    def __init__(self, uuid="", date="", disabled=None, useruuid = ""):
        self.uuid = uuid
        self.date = date
        self.disabled = disabled
        self.useruuid = useruuid
        self.dbType = "usersession"

    def Create(self):
        return f"INSERT INTO usersession (uuid, useruuid) VALUES ('{str(uuid.uuid4())}', '{self.useruuid}');"

# ================== FLASK API ENDPOINTS ==================

@app.route('/')
def home():
    return jsonify({"message": "MentiAPI - Database Connected!"})

@app.route('/db/authenticate/<username>/<password>')
def authenticate(username, password):
    try:
        db = Database()
        user_obj = User(username=username, password=password)
        session_uuid = db.Auth(user_obj)
        
        if session_uuid:
            # Get user details
            user_data = db.Get(f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'")
            if user_data:
                return jsonify({
                    "error": False,
                    "returnValue": [
                        session_uuid,           # session UUID
                        user_data[0],           # user UUID
                        user_data[3],           # username
                        user_data[5],           # email
                        user_data[6],           # firstname
                        user_data[7]            # lastname
                    ]
                })
        
        return jsonify({"error": True, "errorMessage": "Invalid credentials"})
        
    except Exception as e:
        return jsonify({"error": True, "errorMessage": str(e)})

@app.route('/db/get/user/<session_uuid>/<username>')
def get_user(session_uuid, username):
    try:
        db = Database()
        user_data = db.Get(f"SELECT * FROM users WHERE username = '{username}'")
        
        if user_data:
            return jsonify({
                "error": False,
                "returnValue": [
                    user_data[3],  # username
                    user_data[4],  # password
                    user_data[5],  # email
                    user_data[6],  # firstname
                    user_data[7],  # lastname
                    user_data[8]   # admin
                ]
            })
        else:
            return jsonify({"error": True, "errorMessage": "User not found"})
            
    except Exception as e:
        return jsonify({"error": True, "errorMessage": str(e)})

@app.route('/db/create/user/<username>/<password>/<email>/<firstname>/<lastname>/<admin>')
def create_user(username, password, email, firstname, lastname, admin):
    try:
        db = Database()
        user_obj = User(
            username=username, 
            password=password, 
            email=email, 
            firstname=firstname, 
            lastname=lastname, 
            admin=admin
        )
        result = db.Create(user_obj)
        
        if result:
            return jsonify({
                "error": False,
                "returnValue": result,
                "message": f"User {username} created successfully"
            })
        else:
            return jsonify({"error": True, "errorMessage": "User creation failed"})
            
    except Exception as e:
        return jsonify({"error": True, "errorMessage": str(e)})

# Initialize the Flask app
def init_api():
    print("🚀 Starting MentiAPI on http://127.0.0.1:8000")
    app.run(host='127.0.0.1', port=8000, debug=True)

# For direct execution
if __name__ == '__main__':
    init_api()