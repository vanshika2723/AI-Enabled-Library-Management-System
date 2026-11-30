
const Book = require("../models/Book");

// Initialize Gemini lazily (CommonJS compatible)
let aiClient;

const getAIClient = async () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in backend .env");
  }

  if (!aiClient) {
    const { GoogleGenAI } = await import("@google/genai");

    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return aiClient;
};

// Words that should not be used for book searching
const stopWords = [
  "the", "a", "an", "is", "are", "was", "were",
  "for", "to", "of", "in", "on", "with", "and",
  "or", "me", "my", "please", "show", "find",
  "search", "recommend", "suggest", "some", "books",
  "book", "about", "learning", "learn", "want",
  "need", "give", "tell", "available", "library",
  "best", "good", "can", "you", "what", "which",
  "how", "do", "does", "help", "tell", "from",
  "your", "their", "there", "this", "that"
];

// Extract useful search keywords
const extractKeywords = (message) => {
  return message
    .toLowerCase()
    .replace(/[^\w\s+#.-]/g, " ")
    .split(/\s+/)
    .filter((word) => {
      return (
        (word.length > 2 || ["ai", "js", "c"].includes(word)) &&
        !stopWords.includes(word)
      );
    });
};

// Escape regex special characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Search actual books from MongoDB
const searchBooks = async (keywords) => {
  if (!keywords.length) return [];

  const searchConditions = keywords.map((keyword) => {
    const regex = new RegExp(escapeRegex(keyword), "i");

    return {
      $or: [
        { title: regex },
        { author: regex },
        { isbn: regex },
        { category: regex },
        { description: regex },
        { tags: regex },
        { publisher: regex },
      ],
    };
  });

  return Book.find({
    $or: searchConditions,
  })
    .limit(10)
    .select(
      "title author isbn category description coverImage publisher publishedYear totalCopies availableCopies shelfLocation tags language"
    )
    .lean();
};

// Get smart book recommendations
const getSmartRecommendations = async (category, limit = 10) => {
  const filter = category
    ? { category: new RegExp(escapeRegex(category), "i") }
    : {};

  return Book.find(filter)
    .sort({
      availableCopies: -1,
      totalCopies: -1,
      createdAt: -1,
    })
    .limit(limit)
    .select(
      "title author isbn category description coverImage publisher publishedYear totalCopies availableCopies shelfLocation tags language"
    )
    .lean();
};

// Generate intelligent AI response

const generateAIResponse = async (message, books) => {
  const ai = await getAIClient();

  const bookContext = books.length
    ? JSON.stringify(
        books.map((book) => ({
          title: book.title,
          author: book.author,
          category: book.category,
          description: book.description,
          publishedYear: book.publishedYear,
          totalCopies: book.totalCopies,
          availableCopies: book.availableCopies,
          shelfLocation: book.shelfLocation,
          language: book.language,
        })),
        null,
        2
      )
    : "No matching books were found in the library catalog.";

  const prompt = `
You are SmartLib AI, an intelligent library assistant.

Help users with:
- Book recommendations
- Book discovery
- Book availability
- Programming and learning resources
- Library-related questions

IMPORTANT:
- Use supplied MongoDB data for library availability.
- Never invent library books or stock information.
- If no matching books exist, explain that clearly.
- Answer general educational questions helpfully.
- Use friendly, simple language.

LIBRARY BOOK DATA:
${bookContext}

USER QUESTION:
${message}
`;

  // Primary model and fallback model
  const models = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
  ];

  let lastError;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying Gemini model: ${model}`);

        const result = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            maxOutputTokens: 800,
          },
        });

        if (result.text) {
          console.log(`Gemini success: ${model}`);
          return result.text.trim();
        }

        throw new Error("Gemini returned an empty response.");

      } catch (error) {
        lastError = error;

        console.error(
          `Gemini error: ${model}, attempt ${attempt}:`,
          error.status || error.message
        );

        const status = Number(error.status);

        // Retry temporary server or rate-limit errors
        if (![429, 500, 502, 503, 504].includes(status)) {
          break;
        }

        if (attempt < 2) {
          await new Promise((resolve) =>
            setTimeout(resolve, 1500)
          );
        }
      }
    }
  }

  throw lastError || new Error("All Gemini models failed.");
};

// Main AI Assistant Controller
const aiAssistant = async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message.",
      });
    }

    const userMessage = message.trim();

    if (userMessage.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 1000 characters.",
      });
    }

    // Extract search keywords
    const keywords = extractKeywords(userMessage);

    // Find matching books in MongoDB
    const books = await searchBooks(keywords);

    // Generate Gemini AI response
    const response = await generateAIResponse(
      userMessage,
      books
    );

    return res.status(200).json({
      success: true,
      response,
      books,
      totalResults: books.length,
      keywords,
    });

  } catch (error) {
    console.error("SmartLib AI Error:", error);

    return res.status(500).json({
      success: false,
      message:
        "SmartLib AI is temporarily unavailable. Please try again.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};
// Smart Book Recommendations API
const smartRecommendations = async (req, res) => {
  try {
    const category = req.query.category || "";

    const books = await getSmartRecommendations(category);

    return res.status(200).json({
      success: true,
      message: "Smart recommendations fetched successfully.",
      recommendations: books,
      totalResults: books.length,
    });
  } catch (error) {
    console.error("Recommendation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch book recommendations.",
    });
  }
};

const personalizedRecommendations = async (req, res) => {
  try {
    const { interests } = req.body;

    if (
      typeof interests !== "string" ||
      !interests.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter your interests.",
      });
    }

    if (interests.trim().length > 300) {
      return res.status(400).json({
        success: false,
        message: "Interests cannot exceed 300 characters.",
      });
    }

    // Search actual books from MongoDB
    const keywords = extractKeywords(interests);
    const books = await searchBooks(keywords);

    let response;

    if (books.length > 0) {
      // Generate personalized explanation using Gemini
      response = await generateAIResponse(
        `Recommend books from the library based on these interests: ${interests}. Explain briefly why each matching book is useful.`,
        books
      );
    } else {
      response =
        "I couldn't find matching books for these interests in our library. Try another topic or check back when more books are added.";
    }

    return res.status(200).json({
      success: true,
      response,
      recommendations: books,
      totalResults: books.length,
      keywords,
    });
  } catch (error) {
    console.error("Personalized Recommendation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate personalized recommendations.",
    });
  }
};

module.exports = {
  aiAssistant,
  smartRecommendations,
  personalizedRecommendations,
};