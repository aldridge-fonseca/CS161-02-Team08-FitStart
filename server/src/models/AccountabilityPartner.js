const mongoose = require("mongoose");

const partnerSchema = new mongoose.Schema(
  {
    user1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    user2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "active"],
      default: "pending",
    },
  },
  { timestamps: true }
);

partnerSchema.index({ user1: 1 });
partnerSchema.index({ user2: 1 });
partnerSchema.index({ status: 1 });

module.exports = mongoose.model("AccountabilityPartner", partnerSchema);
