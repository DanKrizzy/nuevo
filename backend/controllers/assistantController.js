import asyncHandler from '../utils/asyncHandler.js';
import { replyToAssistant } from '../services/assistantService.js';

export const chat = asyncHandler(async (req, res) => {
  const { messages, locale, page } = req.body || {};
  const data = await replyToAssistant({
    messages,
    locale,
    page,
    user: req.user,
  });

  res.json({ success: true, data });
});
