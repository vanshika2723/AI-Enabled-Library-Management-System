const Notification = require("../models/Notification");
const mongoose = require("mongoose");
const Reservation = require("../models/Reservation");
const Book = require("../models/Book");
const Borrow = require("../models/Borrow");
const User = require("../models/User");
const createAdminNotification = require("../utils/createAdminNotification");
// ===============================
// STUDENT: CREATE RESERVATION
// ===============================


const createReservation = async (req, res) => {
  try {
    const { bookId, startDate, endDate } = req.body;

    const studentId = req.user._id || req.user.id;

    // Required fields validation
    if (!bookId || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Book ID, start date and end date are required.",
      });
    }

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid reservation dates.",
      });
    }

    // End date must be after or equal to start date
    if (end < start) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date.",
      });
    }

    // Start date cannot be in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedStart = new Date(start);
    selectedStart.setHours(0, 0, 0, 0);

    if (selectedStart < today) {
      return res.status(400).json({
        success: false,
        message: "Reservation start date cannot be in the past.",
      });
    }

    // Check book
    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    // Prevent duplicate active reservations
    const existingReservation = await Reservation.findOne({
      book: bookId,
      student: studentId,
      status: { $in: ["Pending", "Approved"] },
    });

    if (existingReservation) {
      return res.status(409).json({
        success: false,
        message: "You already have an active reservation for this book.",
      });
    }

    // Save reservation
    const reservation = await Reservation.create({
      book: bookId,
      student: studentId,
      startDate: start,
      endDate: end,
    });

    // Populate reservation details
    const populatedReservation = await Reservation.findById(
      reservation._id
    )
      .populate("book", "title author isbn category coverImage")
      .populate("student", "name email");

    // Notify student
    try {
      await Notification.create({
        recipient: studentId,
        title: "Reservation Request Submitted",
        message: `Your reservation request for "${book.title}" has been submitted successfully.`,
        type: "reservation",
        link: "/my-reservations",
      });
    } catch (notificationError) {
      console.error(
        "RESERVATION NOTIFICATION ERROR:",
        notificationError
      );
    }

    // Notify all active admins
    try {
      await createAdminNotification({
        title: "New Reservation Request",
        message: `${populatedReservation.student.name} has requested to reserve "${book.title}".`,
        type: "reservation",
        link: "/admin/reservations",
      });
    } catch (notificationError) {
      console.error(
        "ADMIN RESERVATION NOTIFICATION ERROR:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Book reservation created successfully.",
      reservation: populatedReservation,
    });

  } catch (error) {
    console.error("Create Reservation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create reservation.",
      error: error.message,
    });
  }
};



// ===============================
// STUDENT: GET MY RESERVATIONS
// ===============================
const getMyReservations = async (req, res) => {
  try {
    const studentId = req.user._id || req.user.id;

    const reservations = await Reservation.find({
      student: studentId,
    })
      .populate("book", "title author isbn category coverImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: reservations.length,
      reservations,
    });
  } catch (error) {
    console.error("Get My Reservations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your reservations.",
      error: error.message,
    });
  }
};

// ===============================
// STUDENT: CANCEL RESERVATION
// ===============================
const cancelReservation = async (req, res) => {
  try {
    const studentId = req.user._id || req.user.id;

    const reservation = await Reservation.findOne({
      _id: req.params.id,
      student: studentId,
    });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: "Reservation not found.",
      });
    }

    if (!["Pending", "Approved"].includes(reservation.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a ${reservation.status.toLowerCase()} reservation.`,
      });
    }

    reservation.status = "Cancelled";
    reservation.cancelledAt = new Date();

    await reservation.save();

    return res.status(200).json({
      success: true,
      message: "Reservation cancelled successfully.",
      reservation,
    });
  } catch (error) {
    console.error("Cancel Reservation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel reservation.",
      error: error.message,
    });
  }
};

// ===============================
// ADMIN: GET ALL RESERVATIONS
// ===============================
const getAllReservations = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    let reservations = await Reservation.find(filter)
      .populate("book", "title author isbn category coverImage")
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    if (search) {
      const searchTerm = search.toLowerCase();

      reservations = reservations.filter((reservation) => {
        const bookTitle = reservation.book?.title?.toLowerCase() || "";
        const author = reservation.book?.author?.toLowerCase() || "";
        const studentName = reservation.student?.name?.toLowerCase() || "";
        const email = reservation.student?.email?.toLowerCase() || "";

        return (
          bookTitle.includes(searchTerm) ||
          author.includes(searchTerm) ||
          studentName.includes(searchTerm) ||
          email.includes(searchTerm)
        );
      });
    }

    return res.status(200).json({
      success: true,
      total: reservations.length,
      reservations,
    });
  } catch (error) {
    console.error("Get All Reservations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reservations.",
      error: error.message,
    });
  }
};

// ===============================
// ADMIN: UPDATE RESERVATION STATUS
// ===============================

const updateReservationStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { status, rejectionReason, adminNote } = req.body;

    const allowedStatuses = ["Approved", "Rejected", "Fulfilled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reservation status.",
      });
    }

    let reservationId;

    await session.withTransaction(async () => {
      const reservation = await Reservation.findById(
        req.params.id
      ).session(session);

      if (!reservation) {
        throw new Error("Reservation not found.");
      }

      if (["Cancelled", "Rejected", "Fulfilled"].includes(reservation.status)) {
        throw new Error(
          `Reservation cannot be updated because its status is ${reservation.status}.`
        );
      }

      // APPROVE
      if (status === "Approved") {
        reservation.status = "Approved";
        reservation.approvedAt = new Date();
        reservation.rejectionReason = "";
      }

      // REJECT
      if (status === "Rejected") {
        reservation.status = "Rejected";
        reservation.rejectionReason =
          rejectionReason || "No reason provided.";
      }

      // FULFILL: Create Borrow record automatically
      if (status === "Fulfilled") {
        if (reservation.status !== "Approved") {
          throw new Error(
            "Only approved reservations can be fulfilled."
          );
        }

        const today = new Date();
        const startDate = new Date(reservation.startDate);
        const dueDate = new Date(reservation.endDate);

        const todayStart = new Date(today);
        todayStart.setHours(0, 0, 0, 0);

        if (startDate > todayStart) {
          throw new Error(
            "You can issue this book only on or after the reservation start date."
          );
        }

        if (!reservation.endDate || dueDate <= today) {
          throw new Error(
            "Reservation end date must be in the future."
          );
        }

        const book = await Book.findById(
          reservation.book
        ).session(session);

        if (!book) {
          throw new Error("Book not found.");
        }

        if (book.availableCopies <= 0) {
          throw new Error("No copies available for this book.");
        }

        const student = await User.findById(
          reservation.student
        ).session(session);

        if (!student || student.role !== "student" || !student.isActive) {
          throw new Error("Active student not found.");
        }

        const existingBorrow = await Borrow.findOne({
          student: reservation.student,
          book: reservation.book,
          status: { $in: ["Issued", "Overdue"] },
        }).session(session);

        if (existingBorrow) {
          throw new Error(
            "This book is already issued to this student."
          );
        }

        // Create borrowing record
        await Borrow.create(
          [
            {
              student: reservation.student,
              book: reservation.book,
              issueDate: today,
              dueDate,
              status: "Issued",
            },
          ],
          { session }
        );

        // Update available stock
        book.availableCopies -= 1;
        await book.save({ session });

        // Update reservation
        reservation.status = "Fulfilled";
        reservation.fulfilledAt = new Date();
      }

      if (adminNote !== undefined) {
        reservation.adminNote = adminNote;
      }

      await reservation.save({ session });

      reservationId = reservation._id;
    });

    const updatedReservation = await Reservation.findById(
      reservationId
    )
      .populate("book", "title author isbn category coverImage")
      .populate("student", "name email");
// Notify student about reservation status
try {
  const bookTitle = updatedReservation.book?.title || "your reserved book";

  let notificationTitle = "";
  let notificationMessage = "";
  let notificationType = "reservation";

  if (status === "Approved") {
    notificationTitle = "Reservation Approved";
    notificationMessage = `Your reservation for "${bookTitle}" has been approved.`;
  } else if (status === "Rejected") {
    notificationTitle = "Reservation Rejected";
    notificationMessage = `Your reservation for "${bookTitle}" was rejected. Reason: ${updatedReservation.rejectionReason || "No reason provided."}`;
  } else if (status === "Fulfilled") {
    notificationTitle = "Book Issued Successfully";
    notificationMessage = `Your reserved book "${bookTitle}" has been issued successfully. Check your borrowing history for details.`;
    notificationType = "success";
  }

  if (notificationTitle) {
    await Notification.create({
      recipient: updatedReservation.student._id,
      title: notificationTitle,
      message: notificationMessage,
      type: notificationType,
      link: status === "Fulfilled"
        ? "/my-borrowed-books"
        : "/my-reservations",
    });
  }
} catch (notificationError) {
  console.error("RESERVATION STATUS NOTIFICATION ERROR:", notificationError);
}
    return res.status(200).json({
      success: true,
      message: `Reservation ${status.toLowerCase()} successfully.`,
      reservation: updatedReservation,
    });
  } catch (error) {
    console.error("Update Reservation Status Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update reservation.",
    });
  } finally {
    await session.endSession();
  }
};


module.exports = {
  createReservation,
  getMyReservations,
  cancelReservation,
  getAllReservations,
  updateReservationStatus,
};
