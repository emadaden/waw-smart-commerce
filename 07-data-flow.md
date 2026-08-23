# WAW Commerce Data Flow

Customer Web / Mobile / WhatsApp
        |
        v
   API Gateway
        |
        +--> Auth / Roles
        |
        +--> Catalog
        |
        +--> Customer Pricing
        |
        +--> Cart
        |
        +--> Orders
        |
        +--> Inventory
        |
        +--> Payments (adapter)
        |
        +--> Shipping (adapter)
        |
        v
    PostgreSQL

Admin Command Center
        |
        v
       API
        |
        v
    PostgreSQL

AI Agents
        |
        v
 Controlled Commerce Tools
        |
        v
       API
        |
        v
    PostgreSQL
