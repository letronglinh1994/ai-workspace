/* ============================================================================
   maze.js — chỗ dán snippet Maze cho bản nhiều trang.

   Bản build mặc định để TRỐNG (trang vẫn chạy bình thường). Có 2 cách thêm Maze:

   (A) Build lại kèm snippet — khuyến nghị, một lệnh cho cả 96 trang:
         python3 projects/gsv-mobile-app/ui/wireframe/build-pages.py \
           --snippet ~/maze-snippet.html
       Snippet được chèn nguyên văn vào <head> của mọi trang. Khi đó file này
       trong dist/ được ghi đè thành bản rỗng (tránh khởi tạo Maze 2 lần).

   (B) Không build lại: dán snippet vào ĐÚNG file này
       (dist/assets/maze.js — mọi trang đều nạp nó trước app.js).
       Lưu ý: mỗi lần build lại sẽ ghi đè → nhớ dán lại hoặc dùng cách (A).

   Trang nạp:  <script src="../assets/maze.js"></script>   (trước app.js)

   Lưu ý khi test trên Maze:
     · Maze đo click theo phần tử → mỗi màn PHẢI là 1 URL riêng (đã tách).
     · Không bật X-Frame-Options: Maze nhúng site trong iframe.
   ========================================================================== */
