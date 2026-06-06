import { useNavigate } from "react-router-dom";

export default function BookCard({ book }) {

  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/books/${book._id}`)}
      className="bg-white rounded-lg sm:rounded-xl shadow-sm hover:shadow-xl transition duration-300 p-2 sm:p-3 md:p-4 group cursor-pointer"
    >
      
      {/* ẢNH - Responsive height */}
      <div className="h-32 sm:h-40 md:h-48 bg-gray-100 rounded-md sm:rounded-lg mb-2 sm:mb-3 md:mb-4 overflow-hidden">
        {book.coverImage ? (
          <img 
            src={book.coverImage}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs sm:text-sm">
            No Image
          </div>
        )}
      </div>

      {/* TITLE - Responsive font, giới hạn 2 dòng */}
      <h3 className="font-semibold text-sm sm:text-base md:text-lg line-clamp-2 min-h-10 sm:min-h-12">
        {book.title}
      </h3>
      
      {/* AUTHOR */}
      <p className="text-xs sm:text-sm text-gray-500 truncate">
        {book.author}
      </p>

      {/* PRICE & HOT TAG */}
      <div className="flex justify-between items-center mt-2 sm:mt-3">
        <p className="text-red-500 font-bold text-sm sm:text-base">
          {book.price?.toLocaleString()}đ
        </p>

        {book.isHot && (
          <span className="text-[10px] sm:text-xs bg-red-100 text-red-500 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full">
            Hot
          </span>
        )}
      </div>

    </div>
  );
}