-- Run once on existing installations using the original Revision Needed enum.
ALTER TABLE articles MODIFY status
    ENUM('Draft','For Review','Revision Needed','Approved','Published','For Revision') DEFAULT 'Draft';
UPDATE articles SET status = 'For Revision', updated_at = updated_at
    WHERE status = 'Revision Needed';
ALTER TABLE articles MODIFY status
    ENUM('Draft','For Review','For Revision','Approved','Published') DEFAULT 'Draft';
