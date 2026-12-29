NEPAL 1234 - NATIONAL EMERGENCY COORDINATION CONCEPT PROTOTYPE

This is a local, non-operational software demonstration. It is not an official
Government of Nepal service and has no connection to telecom networks or
emergency response agencies. Do not use it to request real emergency help.

DEPARTMENT PORTALS INCLUDED
- National overview and control centre
- Police Department portal
- Fire & Rescue Department portal
- Medical & Ambulance portal
- Traffic Police portal
- Central incident registry

REQUIREMENTS
- Python 3.9 or newer
- pip

RUN ON WINDOWS (PowerShell)
1. Open the NEPAL-1234 folder in VS Code.
2. Open Terminal > New Terminal.
3. Install dependencies:
   py -m pip install -r requirements.txt
4. Start the local server:
   py app.py
5. Open in your browser:
   http://127.0.0.1:5000

The SQLite database nepal1234.db is created automatically on first run.
Existing demo records are retained. The portal categorises records using their
incident category. Police assistance and uncategorised reports appear in Police;
fire, medical, road accident and traffic obstruction reports appear in their
respective portals.

IMPORTANT LIMITATIONS
- No real 1234 telephone number or call centre integration.
- No connection to Nepal Police, fire brigades, hospitals, ambulances or traffic police.
- No live GPS, maps, dispatch, authentication or agency network.
- Demo records are not real emergency reports.
- Government-style branding is illustrative only and does not imply approval.

A real public service would require formal government and telecom approvals,
verified department/station directories, secure authentication and role-based
access, privacy and retention policies, audit logging, encryption, reliable
infrastructure, accessibility testing, incident escalation protocols, legal
review, and independent security and operational testing.
