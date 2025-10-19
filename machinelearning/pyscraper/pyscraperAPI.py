#Import FastAPI and CORSMiddleware
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Time functions for Analytics and Debugging
import time
import datetime

# Base64 for decoding API data

import base64

# WebHost for FastAPI
import uvicorn

import threading

import pyscraperLog

import pyscraperAnalyse

import pyscraperDatabase

import pyscraperSettings



# Instantiate API
api = FastAPI()

def init():
    try:

        # Add CORS middleware
        api.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

        config = uvicorn.Config(app=api, host=pyscraperSettings.APIADR, port=pyscraperSettings.APIPRT)
        server = uvicorn.Server(config=config)
        thread = threading.Thread(target=server.run)

        thread.start() # non-blocking call

        #uvicorn.run(api, host="127.0.0.1", port=8000)

        return pyscraperLog.TaskLog("MentiAI API connection established.")
    except:
        return pyscraperLog.TaskLog("The MentiAI API could not be established. Network/Dependancy issue?", error=True)

class APIResponse():
    def __init__(self, error=False, errorMessage="Request Successful.", returnValue=[]):
        self.error = error
        self.errorMessage = errorMessage
        self.returnValue = returnValue

        if error:
            pyscraperLog.TaskLog(f"API Request Failed; {errorMessage}", error=True)
        else:
            pyscraperLog.TaskLog("API Request Successful.")

# Authenticate user if SessionUUID is valid, data requested belongs to same user as SessionUUID or SessionUUID belongs to an admin.


def APISessionAuth(sessionUUID, userUUID=None):


    db = pyscraperDatabase.Database()


    requestUser = db.Get(pyscraperDatabase.UserSession(uuid=sessionUUID).Find())

    if requestUser == None:
        return False

    returnUser = db.Get(pyscraperDatabase.User(uuid=requestUser[3]).Find())

    # Validate that session token is from an administrator, or user owns accessed resource.
    if (userUUID == requestUser[3] or returnUser[8] == 1):
         return True
    else:
        return False

# Set default API message.
@api.get("/")
async def root():
    return {"message": "MentiAPI"}

@api.get("/ml/analyze/{sessionUUID}/{userUUID}/{datatype}/{text}")
async def mlMessage(sessionUUID: str, userUUID: str, datatype: str, text: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID, userUUID)):

            text = base64.b64decode(text).decode("utf-8")

            waittime = time.perf_counter()

            modelAnalysis = pyscraperAnalyse.ModelAnalyzer()

            modelAnalysis.getText(datatype, text)

            waittime = time.perf_counter() - waittime

            pyscraperLog.TaskLog(f"Operation completed in {str(waittime)} seconds.")

            if modelAnalysis.error:
                return APIResponse(modelAnalysis.error, modelAnalysis.errorMessage)
            else:
                result = db.Create(pyscraperDatabase.UserData(useruuid=userUUID,datatype=datatype,message=text))

                #db.Create(pyscraperDatabase.UserData(useruuid=userUUID,datatype="MLRESULT",message=f"{modelAnalysis.prediction},{modelAnalysis.confidence},{result[0]}"))

                return APIResponse(modelAnalysis.error, modelAnalysis.errorMessage, [modelAnalysis.prediction, modelAnalysis.confidence])

        else:
             return APIResponse(error=True,errorMessage="Session token not valid.")

    except:
        return  APIResponse(error=True,errorMessage="An unexpected error occurred.")

@api.get("/db/create/user/{username}/{password}/{email}/{firstname}/{lastname}")
async def dbCreateUser(username: str, password: str, email: str, firstname: str, lastname: str):
    try:
        db = pyscraperDatabase.Database()

        if (db.Get(pyscraperDatabase.User(username=username).Find()) != None):
            return APIResponse(error=True,errorMessage="Username already taken.")

        if (db.Get(pyscraperDatabase.User(email=email).Find()) != None):
            return APIResponse(error=True,errorMessage="Email address already in use.")

        result = db.Create(pyscraperDatabase.User(username=username,password=password,email=email,firstname=firstname,lastname=lastname,admin=0))

        return APIResponse(returnValue=result)

    except:
        return APIResponse(error=True,errorMessage="An unexpected error occurred.")

@api.get("/db/create/admin/{sessionUUID}/{username}/{password}/{email}/{firstname}/{lastname}/{admin}")
async def dbCreateUser(sessionUUID: str, username: str, password: str, email: str, firstname: str, lastname: str, admin: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID)):

            if (db.Get(pyscraperDatabase.User(username=username).Find()) != None):
                return APIResponse(error=True,errorMessage="Username already taken.")

            if (db.Get(pyscraperDatabase.User(email=email).Find()) != None):
                return APIResponse(error=True,errorMessage="Email address already in use.")

            result = db.Create(pyscraperDatabase.User(username=username,password=password,email=email,firstname=firstname,lastname=lastname,admin=admin))

            return APIResponse(returnValue=result)

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="An unexpected error occurred.")


@api.get("/db/create/userdata/{sessionUUID}/{userUUID}/{datatype}/{message}")
async def dbCreateUserdata(sessionUUID: str, userUUID: str, datatype: str, message: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID, userUUID)):

                base64.b64decode(message).decode("utf-8")

                result = db.Create(pyscraperDatabase.UserData(useruuid=userUUID,datatype=datatype,message=message))

                return APIResponse(returnValue=result)
        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")

    except:
        return APIResponse(error=True,errorMessage="An unexpected error occurred.")

@api.get("/db/get/user/{sessionUUID}/{username}")
async def dbGetUser(sessionUUID: str, username: str):
   # try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID)):

            result = db.Get(pyscraperDatabase.User(username=username).Find())

            if(result):
                result = result[:4] + result[5:]
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="User could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    #except:
        #return APIResponse(error=True,errorMessage="An unexpected error occurred.")

@api.get("/db/get/email/{sessionUUID}/{email}")
async def dbGetEmail(sessionUUID: str, email: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID)):

            result = db.Get(pyscraperDatabase.User(email=email).Find())

            if(result):
                result = result[:4] + result[5:]
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="User could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

@api.get("/db/get/userdata/{sessionUUID}/{userUUID}/{text}")
async def dbGetUserData(sessionUUID: str, userUUID: str, text: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID, userUUID)):

            base64.b64decode(text).decode("utf-8")

            result = db.Get(pyscraperDatabase.UserData(useruuid=userUUID,text=text).Find())
            if(result):
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="Data could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

@api.get("/db/search/user/{sessionUUID}/{username}")
async def dbGetUserdata(sessionUUID: str, username: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID)):

            result = db.Search(pyscraperDatabase.User(username=username).Find())

            if(result):

                result = result[:4] + result[5:]
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="Data could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

# API Database Searches, returning all relevant database objects.

@api.get("/db/search/email/{sessionUUID}/{email}")
async def dbGetUserdata(sessionUUID: str, email: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID)):

            result = db.Search(pyscraperDatabase.User(email=email).Find())

            if(result):
                result = result[:4] + result[5:]
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="Data could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

@api.get("/db/search/userdata/{sessionUUID}/{userUUID}/{text}")
async def dbGetUserdata(sessionUUID: str, userUUID: str, text: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID, userUUID)):

            base64.b64decode(text).decode("utf-8")

            result = db.Search(pyscraperDatabase.UserData(useruuid=userUUID, message=text).Find())


            if(result):
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="Data could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

@api.get("/db/search/usersession/{sessionUUID}/{userUUID}")
async def dbGetUserdata(sessionUUID: str, userUUID: str):
    try:
        db = pyscraperDatabase.Database()

        if (APISessionAuth(sessionUUID, userUUID)):

            result = db.Search(pyscraperDatabase.UserSession(useruuid=userUUID).Find())

            if(result):
                return APIResponse(returnValue=result)
            else:
                return APIResponse(error=True,errorMessage="Data could not be found.")

        else:
            return APIResponse(error=True,errorMessage="Session token not valid.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")

# @api.get("/db/delete/user/{sessionUUID}/{userUUID}")
# async def dbDeleteUser(sessionUUID: str, userUUID: str):
#     try:
#         db = pyscraperDatabase.Database()
#
#         if (APISessionAuth(sessionUUID)):
#             if (db.Delete("users", userUUID)):
#                 return APIResponse(errorMessage="Object deletion successful.")
#             else:
#                 return APIResponse(error=True,errorMessage="Object could not be deleted from database.")
#
#
#         else:
#             return APIResponse(error=True,errorMessage="Session token not valid.")
#
#     except:
#         return APIResponse(error=True,errorMessage="The database is not available, or the object does not exist.")


# @api.get("/db/delete/userdata/{sessionUUID}/{userdataUUID}")
# async def dbDeleteUserdata(sessionUUID: str, userdataUUID: str):
#     try:
#         db = pyscraperDatabase.Database()
#
#         if (APISessionAuth(sessionUUID)):
#             if (db.Delete("userdata", userdataUUID)):
#                 return APIResponse(errorMessage="Object deletion successful.")
#             else:
#                 return APIResponse(error=True,errorMessage="Object could not be deleted from database.")
#
#
#         else:
#             return APIResponse(error=True,errorMessage="Session token not valid.")
#
#     except:
#         return APIResponse(error=True,errorMessage="The database is not available, or the object does not exist.")
#
# @api.get("/db/delete/session/{sessionUUID}/{targetsessionUUID}")
# async def dbDeleteUserdata(sessionUUID: str):
#     try:
#         db = pyscraperDatabase.Database()
#
#         if (APISessionAuth(sessionUUID)):
#             if (db.Delete("usersession", targetsessionUUID)):
#                 return APIResponse(errorMessage="Object deletion successful.")
#             else:
#                 return APIResponse(error=True,errorMessage="Object could not be deleted from database.")
#
#
#         else:
#             return APIResponse(error=True,errorMessage="Session token not valid.")
#
#     except:
#         return APIResponse(error=True,errorMessage="The database is not available, or the object does not exist.")

@api.get("/db/authenticate/{username}/{password}")
async def dbAuthenticate(username: str, password: str):

    try:
        db = pyscraperDatabase.Database()
        result = db.Auth(pyscraperDatabase.User(username=username, password=password))

        if (result):
            return APIResponse(returnValue=result)
        else:
            return APIResponse(error=True,errorMessage="Incorrect password, or user does not exist.")
    except:
        return APIResponse(error=True,errorMessage="The database is not available, or your query was invalid.")
