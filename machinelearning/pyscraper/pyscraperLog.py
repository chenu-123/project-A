# Import unicode decoding for some input sanitisation.
import unidecode

# Time functions for machine learning and analytics/debugging.
import datetime

# Import os directory for file writing.
import os.path

# Library for supporting structure response
#from dataclasses import dataclass

import pyscraperSettings

# Access a file in a directory with specified read and write perms.
def accessFile(directory, filename, mode):
    try:
        file_path = os.path.join(directory, filename)

        if not os.path.isdir(directory):
            os.mkdir(directory)

        tempfile = open(file_path, mode)

        return tempfile
    except:
        print("A system I/O error has occured. Terminating program.")
        exit()

# TODO: Handle and return error function to API.

class TaskLog:
    def __init__(self, message, error=False, date=datetime.datetime.now(), log=True,fatal=False):
        self.error = error
        self.date = date
        self.message = message

        if log:
            self.WriteLog()

        if fatal:
            exit()

        #if error:
        #    return self

    def WriteLog(self):
        consolelog = f"{self.date} Error: {self.error} Message: {self.message}"
        try:
            match pyscraperSettings.DEBUG:
                case "log":
                    tempfile = accessFile('./logs/', 'logs.txt', 'a')
                    tempfile.write(f"\n{consolelog}")
                    tempfile.close()
                case "devel":
                    tempfile = accessFile('./logs/', 'logs.txt', 'a')
                    tempfile.write(f"\n{consolelog}")
                    tempfile.close()
                    print(consolelog)
        except:
            print("A critical error has occured in writing the log. Terminating program.")
            exit()

    def Override(self, TaskLog):
        if TaskLog.error == True & self.error == False:
            self.error = TaskLog.error
            self.date = TaskLog.date
            self.message = TaskLog.message

        if TaskLog.error == False & self.error == False:
            self.error = TaskLog.error
            self.date = TaskLog.date
            self.message = TaskLog.message
