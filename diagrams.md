
# Mermaid Diagrams for HelpDesk UltraSoft

Here are the mermaid diagrams representing the structure and flow of the application.

## 1. Use Case Diagram

This diagram visualizes the actors and their interactions with the system.

```mermaid
usecaseDiagram
    actor "Client" as Cl
    actor "Technician" as Tech
    actor "Manager" as Mgr
    actor "Email System" as EmailSys

    package "HelpDesk UltraSoft" {
        usecase "Login / Authentication" as UC1
        usecase "Create Ticket (Web)" as UC2
        usecase "Import Ticket (Email)" as UC3
        usecase "View Own Tickets" as UC4
        usecase "Reply to Ticket" as UC5
        usecase "Update Ticket Status" as UC6
        usecase "Assign Ticket" as UC7
        usecase "View All Tickets" as UC8
        usecase "Manage Users & SLAs" as UC9
        usecase "View Dashboard/Reports" as UC10
    }

    Cl --> UC1
    Cl --> UC2
    EmailSys --> UC3
    Cl --> UC4
    Cl --> UC5
    
    Tech --> UC1
    Tech --> UC4
    Tech --> UC5
    Tech --> UC6
    Tech --> UC8
    Tech --> UC10

    Mgr --> UC1
    Mgr --> UC5
    Mgr --> UC6
    Mgr --> UC7
    Mgr --> UC8
    Mgr --> UC9
    Mgr --> UC10
    
    UC3 .-> UC2 : Extends
    UC7 --> Tech : Assigns to
```

## 2. Sequence Diagram (Email to Ticket Flow)

This diagram details the `ImportMailCommand` and `MailboxService` execution flow when an email is received.

```mermaid
sequenceDiagram
    participant Scheduler
    participant Command as ImportMailCommand
    participant Service as MailboxService
    participant IMAP as Email Server
    participant DB as Database
    participant User as Usage Model
    participant Ticket as Ticket Model
    participant Notif as Notification Service

    Scheduler->>Command: Run tickets:import-mail
    Command->>Service: importUnseenEmails()
    Service->>IMAP: Connect & Fetch Unseen Messages
    IMAP-->>Service: List of Emails

    loop For Each Email
        Service->>DB: Check if Message-ID exists
        alt Already Imported
            Service->>IMAP: Mark as Seen
        else New Email
            Service->>User: findOrCreateUser(email)
            alt User Not Found
                User->>DB: Create User (Role: Client)
                User->>DB: Create ManagerAccount
                User->>Notif: Send Credentials
            end
            
            Service->>Service: extractTicketNumber(Subject)
            
            alt Is Reply (Subject has TK-XXXX)
                Service->>DB: Find Ticket
                Service->>DB: Create TicketMessage
                Service->>Ticket: Update Status (Open)
                Service->>Notif: Notify Participants
            else Is New Ticket
                Service->>DB: Calculate SLA (Response/Resolution Due)
                Service->>DB: Select Technician (Round-Robin)
                Service->>Ticket: Create Ticket
                Service->>DB: Save Attachments
                Service->>Notif: Notify Technician
            end
            
            Service->>IMAP: Mark as Seen
        end
    end
    
    Service-->>Command: Return Count
    Command-->>Scheduler: Success
```

## 3. Class Diagram

This diagram shows the main database models and their relationships.

```mermaid
classDiagram
    class User {
        +Integer id
        +String name
        +String email
        +String role
        +Integer company_id
        +hasMany(Ticket) assignedTickets
        +hasMany(Ticket) tickets
        +belongsTo(Company)
    }

    class Ticket {
        +Integer id
        +String ticket_number
        +String status
        +String priority
        +DateTime response_due_at
        +DateTime resolution_due_at
        +belongsTo(User) creator
        +belongsTo(User) assignedTo
        +belongsTo(Category)
        +hasMany(TicketMessage)
    }

    class TicketMessage {
        +Integer id
        +String message
        +Boolean is_internal
        +belongsTo(Ticket)
        +belongsTo(User)
        +morphMany(Attachment)
    }

    class Company {
        +Integer id
        +String name
        +String email_domain
        +hasMany(User)
    }

    class Category {
        +Integer id
        +String name
        +hasMany(Ticket)
    }

    class ManagerAccount {
        +Integer id
        +String email
        +String password
        +belongsTo(User)
    }

    class Attachment {
        +Integer id
        +String filename
        +String path
        +Integer attachable_id
        +String attachable_type
    }

    User "1" --> "0..*" Ticket : Creates
    User "1" --> "0..*" Ticket : Assigned To
    User "1" --> "1" ManagerAccount : Has
    Company "1" --> "0..*" User : Employs
    Company "1" --> "0..*" Ticket : Has
    Category "1" --> "0..*" Ticket : Categorizes
    Ticket "1" --> "0..*" TicketMessage : Contains
    TicketMessage "1" --> "0..*" Attachment : Has
    Ticket "1" --> "0..*" Attachment : Has
    User "1" --> "0..*" TicketMessage : Writes
```
