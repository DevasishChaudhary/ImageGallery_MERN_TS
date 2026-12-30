import mongoose, { Schema, Document, Types } from "mongoose";
import bcrypt from "bcryptjs";

// ─────────────────────────────────────────────────────
// INTERFACE: the shape of one user in code
// Document<Types.ObjectId> = a MongoDB document whose _id is an ObjectId
// ─────────────────────────────────────────────────────
export interface IUser extends Document<Types.ObjectId> {
  name: string;
  email: string;
  password: string;                 // the hashed password
  refreshToken: string | null;      // a string, or null when logged out
  createdAt: Date;                  // added by timestamps: true
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;   // our custom method
}

// ─────────────────────────────────────────────────────
// SCHEMA: the MongoDB blueprint
// Schema<IUser> tells TypeScript this schema describes an IUser
// ─────────────────────────────────────────────────────
const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
    },
    refreshToken: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// ─────────────────────────────────────────────────────
// PRE-SAVE HOOK: runs before every save, hashes a changed password
// ─────────────────────────────────────────────────────
UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return;   // skip if the password didn't change

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// ─────────────────────────────────────────────────────
// CUSTOM METHOD: compare a typed password with the stored hash
// "this: IUser" tells TypeScript what "this" is inside the function
// ─────────────────────────────────────────────────────
UserSchema.methods.comparePassword = async function (
  this: IUser,
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>("User", UserSchema);