const mongoose = require("mongoose");

const nudgeSchema = new mongoose.Schema(
  {
    partnershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AccountabilityPartner",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reaction: {
      type: String,
      enum: [
        "keep_going",
        "on_fire",
        "did_you_workout",
        "lets_crush_it",
        "great_job",
        "no_excuses",
        "step_it_up",
        "you_got_this",
        "dont_slack",
        "push_harder",
      ],
      required: true,
    },
    message: {
      type: String,
      maxlength: 200,
      default: "",
    },
  },
  { timestamps: true }
);

nudgeSchema.index({ receiverId: 1, createdAt: -1 });
nudgeSchema.index({ partnershipId: 1 });

module.exports = mongoose.model("Nudge", nudgeSchema);
