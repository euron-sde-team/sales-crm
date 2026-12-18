# API Examples

All examples use `curl`. The backend must be running at `localhost:4000`.

## Create a lead

```bash
curl -s -X POST localhost:4000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Green",
    "email": "jane@green.org",
    "phone": "+15550007777",
    "company": "Green Energy Ltd",
    "message": "Interested in your enterprise plan",
    "source": "api",
    "score": 70
  }'
```

Response (201 on new lead, 200 on deduplicated):

```json
{
  "deduplicated": false,
  "lead": {
    "id": "...",
    "name": "Jane Green",
    "email": "jane@green.org",
    "status": "new",
    "source": "api",
    "dedupe_key": "email:jane@green.org",
    "assigned_to": null,
    "company_id": "...",
    "contact_id": "..."
  }
}
```

## Create a lead via public form

```bash
curl -s -X POST localhost:4000/api/leads/form \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Website",
    "email": "bob@example.com",
    "phone": "+15550009999",
    "message": "Found you on Google!"
  }'
```

Source is automatically set to `"form"`.

## Import leads from CSV

```bash
echo 'name,email,phone,company,message
Alice Alpha,alice@alpha.co,+15550001111,Alpha Corp,Q1 pricing
Bob Beta,bob@beta.io,+15550002222,Beta Inc,API docs' > /tmp/leads.csv

curl -s -X POST localhost:4000/api/leads/import -F "file=@/tmp/leads.csv"
```

## Convert a lead to a deal

```bash
export LEAD_ID="<uuid from create>"
curl -s -X POST localhost:4000/api/leads/$LEAD_ID/convert \
  -H "Content-Type: application/json" \
  -d '{"title": "Enterprise deal", "value": 15000}'
```

## Move a deal to another stage

```bash
export DEAL_ID="<deal uuid>"
export STAGE_ID="<stage uuid>"   # e.g. from GET /api/stages

curl -s -X POST localhost:4000/api/deals/$DEAL_ID/stage \
  -H "Content-Type: application/json" \
  -d "{\"stage_id\": \"$STAGE_ID\"}"
```

## Get dashboard analytics

```bash
curl -s localhost:4000/api/analytics/dashboard | jq .stats
```

## Use the AI assistant

```bash
export LEAD_ID="<lead uuid>"

# Generate lead summary
curl -s -X POST localhost:4000/api/integrations/ai/leads/$LEAD_ID/summary

# Draft a follow-up reply
curl -s -X POST localhost:4000/api/integrations/ai/leads/$LEAD_ID/draft \
  -H "Content-Type: application/json" \
  -d '{"intent": "follow_up"}'

# Suggest next steps
curl -s -X POST localhost:4000/api/integrations/ai/leads/$LEAD_ID/next-steps
```

## Add a note to an entity

```bash
curl -s -X POST "localhost:4000/api/activities/note?entity_type=lead&entity_id=$LEAD_ID" \
  -H "Content-Type: application/json" \
  -d '{"body": "Called Jane — interested but needs approval from her manager"}'
```

## Upload a file attachment

```bash
curl -s -X POST "localhost:4000/api/attachments?entity_type=lead&entity_id=$LEAD_ID" \
  -F "file=@/path/to/proposal.pdf"
```

## Send a mock email

```bash
curl -s -X POST localhost:4000/api/integrations/email/send \
  -H "Content-Type: application/json" \
  -d "{
    \"to\": \"jane@green.org\",
    \"subject\": \"Following up\",
    \"body\": \"Hi Jane, thanks for your interest...\",
    \"entity_type\": \"lead\",
    \"entity_id\": \"$LEAD_ID\"
  }"
```

## Send a mock WhatsApp message

```bash
curl -s -X POST localhost:4000/api/integrations/whatsapp/send \
  -H "Content-Type: application/json" \
  -d "{
    \"to\": \"+15550007777\",
    \"body\": \"Hi Jane! This is a test WhatsApp message.\",
    \"entity_type\": \"lead\",
    \"entity_id\": \"$LEAD_ID\"
  }"
```