# Import the Natural Language Toolkit for text analysis.
import nltk

# Import system library for passing arguments.
import sys

# Time functions for machine learning and analytics/debugging.
import pyscraperSettings
import pyscraperLog
import pyscraperAPI
import pyscraperDatabase

# Initialise program requirements.
def initialise():
    try:
        # Create global variables.
        pyscraperSettings.init()

        # FIXED: USE YOUR REAL DATABASE CREDENTIALS
        pyscraperSettings.DEBUG = "devel"  # Changed to see errors

        pyscraperSettings.DBADR = "127.0.0.1"
        pyscraperSettings.DBUSR = "root"      # ← CHANGED from "testing"
        pyscraperSettings.DBPWD = "password"  # ← CHANGED from "testing" - USE YOUR PASSWORD
        pyscraperSettings.DBNME = "mentai"    # ← CHANGED from "testing"

        pyscraperSettings.APIADR = "127.0.0.1"
        pyscraperSettings.APIPRT = 8000

        parseArguments()

        # Inform user that program is downloading requirements if needed.
        pyscraperLog.TaskLog("Checking program dependencies.")

        # Download the Natural Language Toolkit requirements.
        try:
            nltk.download('stopwords', quiet=True)
            nltk.download('punkt_tab', quiet=True)
            nltk.download('vader_lexicon', quiet=True)
            print("✅ NLTK dependencies downloaded")
        except Exception as e:
            print(f"⚠️ NLTK download warning: {e}")

        # Log that the program has started successfully.
        pyscraperLog.TaskLog("Program initialised successfully.")
        
        print("✅ Database Configuration:")
        print(f"   Host: {pyscraperSettings.DBADR}")
        print(f"   User: {pyscraperSettings.DBUSR}")
        print(f"   Database: {pyscraperSettings.DBNME}")
        
    except Exception as e:
        pyscraperLog.TaskLog(f"Program could not be initialised: {str(e)}", error=True, fatal=True)

# Parse program arguments.
def parseArguments():
    # Default Error Message.
    argumentError = """Invalid argument. Please use one of the following:
debug=none,log,devel
inputtext=Yourtext
help
"""

    try:
        if len(sys.argv) > 1:
            for argument in sys.argv:
                if argument != sys.argv[0]:
                    argvar = argument.split("=")
                    match argvar[0]:
                        # Debug options, where debug signifies the logging level.
                        case "debug":
                            match argvar[1].lower():
                                # No logging.
                                case "none":
                                    pyscraperSettings.DEBUG = "none"
                                # Logging to logfile
                                case "log":
                                    pyscraperSettings.DEBUG = "log"
                                # Logging to console and logfile.
                                case "devel":
                                    pyscraperSettings.DEBUG = "devel"
                                case _:
                                    print(argumentError)
                                    exit()
                        # Help option, which prints possible commands to the terminal.
                        case "help":
                            try:
                                helpfile = pyscraperLog.accessFile('./docs/', 'instructions.txt', 'r')
                                helpfile = helpfile.read()
                                print(helpfile)
                            except:
                                print("Help file not found")
                            exit()
                        case "dbaddress":
                            pyscraperSettings.DBADR = argvar[1]
                        case "dbuser":
                            pyscraperSettings.DBUSR = argvar[1]
                        case "dbpassword":
                            pyscraperSettings.DBPWD = argvar[1]
                        case "dbname":
                            pyscraperSettings.DBNME = argvar[1]
                        # Return an error as argument is invalid.
                        case _:
                            print(argumentError)
                            exit()
                    pyscraperLog.TaskLog(f"The following parameters were passed to the program: {sys.argv}")

    except Exception as e:
        pyscraperLog.TaskLog(f"Arguments error: {str(e)}", error=True, fatal=True)

# Initialise runtime settings, then the program and process text.
def main():
    try:
        # Get project settings and arguments.
        initialise()

        print("🚀 Starting MentiAI Python Backend...")
        print("📍 API will be available at: http://127.0.0.1:8000")
        print("🔧 Available Endpoints:")
        print("   - GET  /db/authenticate/<username>/<password>")
        print("   - GET  /db/get/user/<session>/<username>")
        print("   - GET  /db/create/user/<user>/<pass>/<email>/<first>/<last>/<admin>")
        
        # Test database connection
        try:
            db = pyscraperDatabase.Database()
            print("✅ Database connection successful!")
        except Exception as e:
            print(f"❌ Database connection failed: {e}")
            print("💡 Check your MySQL credentials in pyscraperSettings")

        # Start the Flask API
        print("🌐 Starting Flask API server...")
        pyscraperDatabase.init_api()

    except Exception as e:
        print(f"❌ Fatal error: {e}")
        pyscraperLog.TaskLog(f"Main execution failed: {str(e)}", error=True, fatal=True)

if __name__ == "__main__":
    main()