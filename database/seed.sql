USE secondbay;

START TRANSACTION;

-- Demo account password for all three users: password
INSERT INTO users (email, password_hash, display_name, role)
VALUES (
  'seller@secondbay.test',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'テスト出品者',
  'user'
)
ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @seller_id := LAST_INSERT_ID();

INSERT INTO users (email, password_hash, display_name, role)
VALUES (
  'buyer@secondbay.test',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'テスト購入者',
  'user'
)
ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @buyer_id := LAST_INSERT_ID();

INSERT INTO users (email, password_hash, display_name, role)
VALUES (
  'admin@secondbay.test',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'テスト管理者',
  'admin'
)
ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @admin_id := LAST_INSERT_ID();

INSERT INTO categories (name)
SELECT '家電'
WHERE NOT EXISTS (
  SELECT 1 FROM categories WHERE parent_id IS NULL AND name = '家電'
);
SET @electronics_id := (
  SELECT id FROM categories WHERE parent_id IS NULL AND name = '家電' ORDER BY id LIMIT 1
);

INSERT INTO categories (parent_id, name)
SELECT @electronics_id, 'オーディオ'
WHERE NOT EXISTS (
  SELECT 1 FROM categories WHERE parent_id = @electronics_id AND name = 'オーディオ'
);
SET @audio_id := (
  SELECT id FROM categories WHERE parent_id = @electronics_id AND name = 'オーディオ' ORDER BY id LIMIT 1
);

INSERT INTO categories (name)
SELECT '本・書籍'
WHERE NOT EXISTS (
  SELECT 1 FROM categories WHERE parent_id IS NULL AND name = '本・書籍'
);
SET @books_id := (
  SELECT id FROM categories WHERE parent_id IS NULL AND name = '本・書籍' ORDER BY id LIMIT 1
);

INSERT INTO user_addresses (
  user_id, recipient_name, phone, postal_code, prefecture, city, address_line1, is_default
)
SELECT @buyer_id, 'テスト購入者', '000-0000-0000', '000-0000', '東京都', 'テスト市',
       'テスト町1-1', TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM user_addresses
  WHERE user_id = @buyer_id AND postal_code = '000-0000' AND address_line1 = 'テスト町1-1'
);
SET @address_id := (
  SELECT id FROM user_addresses
  WHERE user_id = @buyer_id AND postal_code = '000-0000' AND address_line1 = 'テスト町1-1'
  ORDER BY id LIMIT 1
);

INSERT INTO products (
  seller_id, category_id, title, description, item_condition, price,
  shipping_method, status, listed_at
)
SELECT @seller_id, @audio_id, 'テスト用ワイヤレスイヤホン',
       '動作確認済みのテスト商品です。', 'good', 3500.00,
       'らくらく配送（テスト）', 'reserved', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM products WHERE seller_id = @seller_id AND title = 'テスト用ワイヤレスイヤホン'
);
SET @earbuds_id := (
  SELECT id FROM products WHERE seller_id = @seller_id AND title = 'テスト用ワイヤレスイヤホン'
  ORDER BY id LIMIT 1
);

INSERT INTO products (
  seller_id, category_id, title, description, item_condition, price,
  shipping_method, status, listed_at
)
SELECT @seller_id, @books_id, 'テスト用SQL入門書',
       '書き込みのないテスト用書籍です。', 'like_new', 1200.00,
       'ゆうパケット（テスト）', 'listed', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM products WHERE seller_id = @seller_id AND title = 'テスト用SQL入門書'
);
SET @book_id := (
  SELECT id FROM products WHERE seller_id = @seller_id AND title = 'テスト用SQL入門書'
  ORDER BY id LIMIT 1
);

INSERT INTO products (
  seller_id, category_id, title, description, item_condition, price,
  shipping_method, status, listed_at
)
SELECT @seller_id, @audio_id, '取引完了済みテストカメラ',
       '評価確認用のテスト商品です。', 'fair', 5000.00,
       '宅配便（テスト）', 'sold', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM products WHERE seller_id = @seller_id AND title = '取引完了済みテストカメラ'
);
SET @camera_id := (
  SELECT id FROM products WHERE seller_id = @seller_id AND title = '取引完了済みテストカメラ'
  ORDER BY id LIMIT 1
);

INSERT INTO product_images (product_id, image_url, sort_order)
SELECT @earbuds_id, 'https://example.com/test/earbuds.jpg', 0
WHERE NOT EXISTS (
  SELECT 1 FROM product_images
  WHERE product_id = @earbuds_id AND image_url = 'https://example.com/test/earbuds.jpg'
);
INSERT INTO product_images (product_id, image_url, sort_order)
SELECT @book_id, 'https://example.com/test/sql-book.jpg', 0
WHERE NOT EXISTS (
  SELECT 1 FROM product_images
  WHERE product_id = @book_id AND image_url = 'https://example.com/test/sql-book.jpg'
);

INSERT IGNORE INTO favorites (user_id, product_id)
VALUES (@buyer_id, @earbuds_id), (@buyer_id, @book_id);

INSERT INTO conversations (product_id, seller_id, buyer_id)
VALUES (@earbuds_id, @seller_id, @buyer_id)
ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @conversation_id := LAST_INSERT_ID();

INSERT INTO messages (conversation_id, sender_id, body)
SELECT @conversation_id, @buyer_id, '購入前に商品の状態を確認したいです。（テスト）'
WHERE NOT EXISTS (
  SELECT 1 FROM messages
  WHERE conversation_id = @conversation_id AND sender_id = @buyer_id
    AND body = '購入前に商品の状態を確認したいです。（テスト）'
);
INSERT INTO messages (conversation_id, sender_id, body)
SELECT @conversation_id, @seller_id, '動作確認済みです。（テスト）'
WHERE NOT EXISTS (
  SELECT 1 FROM messages
  WHERE conversation_id = @conversation_id AND sender_id = @seller_id
    AND body = '動作確認済みです。（テスト）'
);

INSERT INTO orders (
  product_id, seller_id, buyer_id, shipping_address_id, status, payment_status,
  item_price, shipping_fee, shipping_method, recipient_name, recipient_phone,
  postal_code, prefecture, city, address_line1
)
SELECT @earbuds_id, @seller_id, @buyer_id, @address_id, 'awaiting_payment', 'pending',
       3500.00, 0.00, 'らくらく配送（テスト）', 'テスト購入者', '000-0000-0000',
       '000-0000', '東京都', 'テスト市', 'テスト町1-1'
WHERE NOT EXISTS (
  SELECT 1 FROM orders WHERE product_id = @earbuds_id AND status <> 'cancelled'
);
SET @pending_order_id := (
  SELECT id FROM orders WHERE product_id = @earbuds_id AND status <> 'cancelled'
  ORDER BY id LIMIT 1
);

INSERT INTO orders (
  product_id, seller_id, buyer_id, shipping_address_id, status, payment_status,
  item_price, shipping_fee, shipping_method, recipient_name, recipient_phone,
  postal_code, prefecture, city, address_line1, ordered_at, paid_at, shipped_at,
  delivered_at, completed_at
)
SELECT @camera_id, @seller_id, @buyer_id, @address_id, 'completed', 'succeeded',
       5000.00, 0.00, '宅配便（テスト）', 'テスト購入者', '000-0000-0000',
       '000-0000', '東京都', 'テスト市', 'テスト町1-1',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY),
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY),
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 4 DAY),
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 3 DAY),
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM orders WHERE product_id = @camera_id AND status <> 'cancelled'
);
SET @completed_order_id := (
  SELECT id FROM orders WHERE product_id = @camera_id AND status = 'completed'
  ORDER BY id LIMIT 1
);

INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note)
SELECT @pending_order_id, @buyer_id, NULL, 'awaiting_payment', 'テスト取引を作成'
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @pending_order_id AND new_status = 'awaiting_payment'
);

INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note, created_at)
SELECT @completed_order_id, @buyer_id, NULL, 'awaiting_payment', 'テスト取引を作成',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @completed_order_id AND new_status = 'awaiting_payment'
);
INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note, created_at)
SELECT @completed_order_id, @buyer_id, 'awaiting_payment', 'paid', 'テスト決済完了',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 5 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @completed_order_id AND new_status = 'paid'
);
INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note, created_at)
SELECT @completed_order_id, @seller_id, 'paid', 'shipped', 'テスト発送',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 4 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @completed_order_id AND new_status = 'shipped'
);
INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note, created_at)
SELECT @completed_order_id, @buyer_id, 'shipped', 'delivered', 'テスト配達完了',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 3 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @completed_order_id AND new_status = 'delivered'
);
INSERT INTO order_status_history (order_id, changed_by, old_status, new_status, note, created_at)
SELECT @completed_order_id, @buyer_id, 'delivered', 'completed', 'テスト取引完了',
       DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 DAY)
WHERE NOT EXISTS (
  SELECT 1 FROM order_status_history
  WHERE order_id = @completed_order_id AND new_status = 'completed'
);

INSERT IGNORE INTO reviews (order_id, reviewer_id, reviewee_id, rating, comment)
VALUES
  (@completed_order_id, @buyer_id, @seller_id, 5, 'スムーズな取引でした。（テスト）'),
  (@completed_order_id, @seller_id, @buyer_id, 5, 'ありがとうございました。（テスト）');

INSERT INTO reports (reporter_id, product_id, reason, details, status)
SELECT @buyer_id, @book_id, 'テスト通報', '管理画面表示確認用のデータです。', 'open'
WHERE NOT EXISTS (
  SELECT 1 FROM reports
  WHERE reporter_id = @buyer_id AND product_id = @book_id AND reason = 'テスト通報'
);


UPDATE users
SET password_hash = '$2a$10$CHKSdqLS5OuClisyraz/rOLUyEQ/PL4dj3AStyZ7lO7WFXHgf9Yx6'
WHERE email IN (
  'admin@secondbay.test',
  'buyer@secondbay.test',
  'seller@secondbay.test'
);

COMMIT;
