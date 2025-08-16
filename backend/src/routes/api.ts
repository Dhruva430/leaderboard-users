import { Router } from "express";
import { ClaimHistory, IUser, User } from "../db";
import { CreateUserSchema } from "../types";

const router: Router = Router();

function mapUserToResponse(user: IUser) {
  return {
    id: user._id,
    name: user.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    rewards: user.rewards,
  };
}

router.post("/users", async (req, res) => {
  const { name } = await CreateUserSchema.parseAsync(req.body);
  const user = new User({ name });
  await user.save();
  await user.populate("_id");
  res.status(201).json(mapUserToResponse(user));
});

router.get("/users", async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;
  const totalUsers = await User.countDocuments();
  const totalPages = Math.ceil(totalUsers / limit);
  const users = await User.find()
    .sort({ rewards: -1, updatedAt: -1 })
    .skip(skip)
    .limit(limit);
  res.json({
    users: users.map(mapUserToResponse),
    totalUsers,
    totalPages,
    currentPage: page,
  });
});

router.post("/users/:id/rewards", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  const rewards = Math.floor(Math.random() * 10) + 1;
  user.rewards += rewards;
  user.updatedAt = new Date();
  await user.save();

  const claimHistory = new ClaimHistory({
    rewards,
    user,
  });

  await claimHistory.save();
  res.json(mapUserToResponse(user));
});

router.get("/history", async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;
  const totalHistory = await ClaimHistory.countDocuments();
  const totalPages = Math.ceil(totalHistory / limit);
  const history = await ClaimHistory.find()
    .sort({ claimedAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("user");

  res.json({
    history,
    totalHistory,
    totalPages,
    currentPage: page,
  });
});

export { router as apiRouter };
