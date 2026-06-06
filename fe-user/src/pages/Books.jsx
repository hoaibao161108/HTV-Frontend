import { useEffect, useState, useCallback, useMemo } from "react";
import API from "../services/axiosInstance";
import BookCard from "../components/BookCard";

export default function Home() {

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [expandedHot, setExpandedHot] = useState(false); // Thêm state cho HOT
  const [loading, setLoading] = useState(true);

  // Fetch books
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const res = await API.get("/books");
        setBooks(res.data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  // LẤY CATEGORY (dùng useMemo để tránh tính toán lại không cần thiết)
  const categories = useMemo(() => {
    return [...new Set(books.map(b => b.category).filter(Boolean))];
  }, [books]);

  // SORT CATEGORY
  const sortedCategories = useMemo(() => {
    return ["HOT", ...categories.filter(c => c !== "HOT").sort()];
  }, [categories]);

  // FILTER SEARCH + CATEGORY
  const filteredBooks = useMemo(() => {
    return books.filter(b => {
      const matchSearch = (b.title || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchCategory = !selectedCategory ||
        (selectedCategory === "HOT" ? b.isHot : b.category === selectedCategory);

      return matchSearch && matchCategory;
    });
  }, [books, search, selectedCategory]);

  // Lấy sách HOT (có xem thêm)
  const getHotBooks = useCallback(() => {
    const allHotBooks = books
      .filter(b => b.isHot)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return expandedHot ? allHotBooks : allHotBooks.slice(0, 6);
  }, [books, expandedHot]);

  // Hàm lấy sách theo thể loại (có giới hạn)
  const getBooksByCategory = useCallback((category, limit = 6) => {
    let categoryBooks = books.filter(b => b.category === category);
    
    // Sắp xếp: sách HOT lên đầu, sau đó theo ngày tạo mới nhất
    categoryBooks = categoryBooks.sort((a, b) => {
      if (a.isHot && !b.isHot) return -1;
      if (!a.isHot && b.isHot) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    
    const isExpanded = expandedCategories.has(category);
    return isExpanded ? categoryBooks : categoryBooks.slice(0, limit);
  }, [books, expandedCategories]);

  // Hàm toggle xem thêm cho category
  const toggleExpandCategory = useCallback((category) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  }, []);

  // Toggle xem thêm cho HOT
  const toggleExpandHot = useCallback(() => {
    setExpandedHot(prev => !prev);
  }, []);

  if (loading) {
    return (
      <div className="bg-[#FBEFEF] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải sách...</p>
        </div>
      </div>
    );
  }

  const hotBooks = getHotBooks();
  const totalHotBooks = books.filter(b => b.isHot).length;
  const hasMoreHot = totalHotBooks > 6;

  return (
    <>
      <div className="bg-[#FBEFEF] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">

          {/* HERO */}
          <div
            className="mt-4 sm:mt-6 rounded-xl py-12 sm:py-20 text-center px-4"
            style={{
              background: "linear-gradient(90deg, #FBE6E4 27%, #FCECD9 100%)"
            }}
          >
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              Chào mừng đến với Book Haven
            </h1>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto px-2">
              Khám phá thế giới tri thức với hàng nghìn đầu sách chất lượng.
            </p>
          </div>

          {/* SEARCH + FILTER */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-8 sm:mt-10 bg-white p-4 rounded-lg shadow border border-gray-100">
            <input
              placeholder="Tìm sách..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border px-4 py-2 rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-red-400"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border px-4 py-2 rounded-lg text-sm sm:text-base bg-white focus:outline-none focus:ring-2 focus:ring-red-400"
            >
              <option value="">Tất cả thể loại</option>
              <option value="HOT">🔥 Sách hot</option>
              {categories.sort().map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* KẾT QUẢ TÌM KIẾM / FILTER */}
          {(search || selectedCategory) ? (
            <div className="mt-8 sm:mt-10">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">
                Kết quả tìm kiếm
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                {filteredBooks.map(book => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>
              {filteredBooks.length === 0 && (
                <p className="text-gray-500 mt-6 text-center">Không tìm thấy sách</p>
              )}
            </div>
          ) : (
            <>
              {/* SÁCH HOT - Có nút xem thêm */}
              {hotBooks.length > 0 && (
                <>
                  <div className="flex justify-between items-center mt-12 sm:mt-16 mb-2">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      🔥 Sách hot
                    </h2>
                    {hasMoreHot && (
                      <button
                        onClick={toggleExpandHot}
                        className="text-sm text-red-500 hover:text-red-600 font-medium flex items-center gap-1 transition"
                      >
                        {expandedHot ? (
                          <>⬆ Thu gọn</>
                        ) : (
                          <>Xem thêm ({totalHotBooks - 6} cuốn còn lại) →</>
                        )}
                      </button>
                    )}
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-4 sm:mb-6">
                    Những cuốn sách được yêu thích nhất
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                    {hotBooks.map(book => (
                      <BookCard key={book._id} book={book} />
                    ))}
                  </div>
                </>
              )}

              {/* CÁC THỂ LOẠI KHÁC */}
              {sortedCategories
                .filter(c => c !== "HOT")
                .map(category => {
                  const categoryBooks = getBooksByCategory(category);
                  const totalBooksInCategory = books.filter(b => b.category === category).length;
                  const hasMore = totalBooksInCategory > 6;

                  if (categoryBooks.length === 0) return null;

                  return (
                    <div key={category} className="mt-12 sm:mt-16">
                      <div className="flex justify-between items-center mb-2">
                        <h2 className="text-xl sm:text-2xl font-bold">
                          📚 {category}
                        </h2>
                        {hasMore && (
                          <button
                            onClick={() => toggleExpandCategory(category)}
                            className="text-sm text-red-500 hover:text-red-600 font-medium flex items-center gap-1 transition"
                          >
                            {expandedCategories.has(category) ? (
                              <>⬆ Thu gọn</>
                            ) : (
                              <>Xem thêm ({totalBooksInCategory - 6} cuốn còn lại) →</>
                            )}
                          </button>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-500 mb-4 sm:mb-6">
                        Sách thuộc thể loại {category}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
                        {categoryBooks.map(book => (
                          <BookCard key={book._id} book={book} />
                        ))}
                      </div>
                    </div>
                  );
                })}
            </>
          )}

        </div>
      </div>
    </>
  );
}