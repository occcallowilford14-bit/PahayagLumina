# PahayagLumina: Campus Paper Workflow

## My system: PahayagLumina: Campus Paper Workflow

**Developer:** Wilford Callo (BSIT-3E)

### The problem in my own words

The campus publication receives articles from student writers through email attachments. Editors sometimes have difficulty tracking which articles have already been reviewed, approved, or published. This can cause confusion and may result in unfinished or unapproved articles being published by mistake. My system will organize the article submission and review process to make publication easier and more accurate.

### Roles

| Role | What they can do |
|---|---|
| Writer | Create and edit their own articles, submit drafts for review, and view editor feedback. |
| Editor | View submitted articles, review drafts, add review notes, return articles for revision, approve articles, and publish approved articles. |

### Resources (my database tables)

| Resource | Fields |
|---|---|
| Users | id, name, email, password, role |
| Articles | id, user_id, section_id, title, content, status, created_at |
| Sections | id, section_name, description |
| Review Notes | id, article_id, editor_id, comment, created_at |

### Key feature

The main feature of PahayagLumina is the article approval workflow. An article must pass through the proper statuses: Draft, For Review, Approved, and Published. The PHP backend will check the user's role and article status to ensure that only authorized editors can approve or publish articles, preventing unauthorized publication.

### Rules (who can do what)

- Writers can create and edit only their own articles.
- Writers can submit their draft articles for editor review.
- Writers cannot approve or publish articles.
- Editors can review submitted articles and provide feedback.
- Editors can return articles to writers for revision.
- Only editors can approve and publish articles.
- Articles must be approved before they can be published.
- Only published articles can appear on the public page.