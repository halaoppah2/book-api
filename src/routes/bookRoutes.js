import express from "express";
import cloudinary from "../lib/cloudinary.js";
import Book from "../models/Book.js";
import protectRoute  from "../middleware/auth.middleware.js";

const router = express.Router();

// buiding RESTful API for books

// @route POST /api/books / endpoint to create a new book
router.post("/", protectRoute, async (req, res) => {
  try {
    const { title, caption, rating, image } = req.body;

    // validate input
    if (!title || !caption || !rating || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // upload image to cloudinary
    const uploadResponse = await cloudinary.uploader.upload(image);
    const imageUrl = uploadResponse.secure_url;
   
    // save book to database
    const newBook = new Book({
      title,
      caption,
      rating,
      image: imageUrl,
      user: req.user._id
    });

    await newBook.save();
    res.status(201).json({ message: "Book created successfully", book: newBook });

  } catch (error) {
    console.error("Error creating book:", error);
    res.status(500).json({ message: error.message });
  }
});


// @route GET /api/books / endpoint to get all books with pagination
// pagination => infinite loading/scrolling
router.get("/", protectRoute, async (req, res) => {
    try {
      // page query param for pagination
      const page = req.query.page || 1;
      const limit = req.query.limit || 5;
      const skip = (page - 1) * limit;

      const books = await Book.find()
      .sort({ createdAt: -1 }) //dec
      .skip(skip)
      .limit(limit)
      .populate("user", "username profileImage"); 
      
      // get total count of books for pagination
      const totalBooks = await Book.countDocuments();

      res.send({
        books,
        currentPage: page,
        totalBooks,
        totalPages: Math.ceil(totalBooks / limit)
      });

    } catch (error) {
        console.error("Error fetching books:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// @route GET /api/books/user / endpoint to get books by the logged in user
router.get("/user", protectRoute, async (req, res) => {
  try {
    const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    console.error("Error fetching user's books:", error);
    res.status(500).json({ message: "Server error" });
  }
});
  
// endpoint for deleting book
router.delete("/:id", protectRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    // check if user is the creator of the book
    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Unauthorized to delete this book" });
    }

    // delete image from cloudinary
   if (book.image && book.image.includes(cloudinary)) {
    try {
      const publicId = book.image.split("/").pop().split(".")[0]; // extract public ID from URL
      await cloudinary.uploader.destroy(publicId); //this will delete the image from cloudinary

    } catch (deleteError) {
      console.error("Error deleting image from Cloudinary:", deleteError);
      
    }

   }

    await book.deleteOne();
    res.json({ message: "Book deleted successfully" });

  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});


export default router;