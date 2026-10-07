const store = require('../models/store');

/**
 * Transparent Learnova Credit Cost Matrix
 */
const PRICING = {
  PDF_ANALYSIS_BASE: 5,
  PDF_ANALYSIS_PER_PAGE: 0.5, // 1 credit per 2 pages
  LESSON_GENERATION: 8,
  TTS_SYNTHESIS: 4,
  SUPPLEMENTARY_RESEARCH: 2,
  DOUBT_INTERACTION: 1
};

/**
 * Calculates estimated cost for an operation before execution
 */
const estimateCost = (operationType, params = {}) => {
  switch (operationType) {
    case 'pdf_analysis': {
      const pages = Number(params.pageCount) || 1;
      const calculated = Math.ceil(PRICING.PDF_ANALYSIS_BASE + (pages * PRICING.PDF_ANALYSIS_PER_PAGE));
      const total = Math.min(25, Math.max(5, calculated));
      return {
        operation: 'Deep PDF Analysis & Knowledge Map',
        estimatedCredits: total,
        breakdown: [
          { item: 'Base Hierarchical Parsing', credits: PRICING.PDF_ANALYSIS_BASE },
          { item: `Page Chunking & AST Extraction (${pages} pages)`, credits: total - PRICING.PDF_ANALYSIS_BASE }
        ],
        requiresConfirmation: total >= 15
      };
    }

    case 'lesson_generation': {
      const withTTS = params.includeTTS !== false;
      const withResearch = params.includeResearch !== false;
      const lessonCost = PRICING.LESSON_GENERATION;
      const ttsCost = withTTS ? PRICING.TTS_SYNTHESIS : 0;
      const researchCost = withResearch ? PRICING.SUPPLEMENTARY_RESEARCH : 0;
      const total = lessonCost + ttsCost + researchCost;

      const breakdown = [
        { item: 'Pedagogical Lesson Generation', credits: lessonCost }
      ];
      if (withTTS) breakdown.push({ item: 'Neural TTS Voice Synthesis', credits: ttsCost });
      if (withResearch) breakdown.push({ item: 'Authoritative Web Research', credits: researchCost });

      return {
        operation: `Topic Lesson: ${params.topicTitle || 'Selected Topic'}`,
        estimatedCredits: total,
        breakdown,
        requiresConfirmation: total >= 20
      };
    }

    case 'doubt_interaction': {
      return {
        operation: 'Context-Aware Doubt Resolution',
        estimatedCredits: PRICING.DOUBT_INTERACTION,
        breakdown: [
          { item: 'Doubt Context & Blackboard Visualization', credits: PRICING.DOUBT_INTERACTION }
        ],
        requiresConfirmation: false
      };
    }

    default:
      return {
        operation: 'Learnova AI Operation',
        estimatedCredits: 1,
        breakdown: [{ item: 'Standard Query', credits: 1 }],
        requiresConfirmation: false
      };
  }
};

const mongoose = require('mongoose');

/**
 * Authoritatively check balance and deduct credits via atomic operation
 */
const deductCredits = async ({ userId = 'user_default', type, operation, credits, referenceId }) => {
  const isMongo = mongoose.connection.readyState === 1;

  if (isMongo) {
    const UserModel = mongoose.models.User || mongoose.model('User');
    let dbUser = null;
    if (mongoose.Types.ObjectId.isValid(userId)) {
      dbUser = await UserModel.findById(userId);
    }
    if (!dbUser && userId) {
      dbUser = await UserModel.findOne({ email: userId.toLowerCase().trim() });
    }

    if (dbUser && dbUser.role === 'admin') {
      console.log(`[Credit Ledger] User "${userId}" has role=admin. Exempt from credit charge (${credits} credits skipped).`);
      return {
        success: true,
        deducted: 0,
        balance: 999999,
        credits: 999999,
        isAdminExempt: true,
        message: 'Admin account is exempt from credit deduction.'
      };
    }

    // Deduplication check: Prevent double charging on refresh or duplicate requests
    if (referenceId) {
      const recentTx = store.getCreditTransactions(userId).find(tx => 
        tx.referenceId === referenceId && 
        tx.type === type && 
        (new Date() - new Date(tx.createdAt)) < 5 * 60 * 1000
      );
      if (recentTx) {
        return {
          success: true,
          transaction: recentTx,
          balance: dbUser?.credits ?? 100,
          credits: dbUser?.credits ?? 100,
          isDuplicate: true
        };
      }
    }

    const currentBalance = dbUser ? (dbUser.credits ?? 0) : 0;
    if (currentBalance < credits) {
      throw new Error(`Insufficient credits. Required: ${credits}, Available: ${currentBalance}. Please top up your credits to proceed.`);
    }

    // Atomic MongoDB decrement: User.findByIdAndUpdate(userId, { $inc: { credits: -cost } }, { new: true })
    const updatedUser = await UserModel.findByIdAndUpdate(
      dbUser ? dbUser._id : userId,
      { $inc: { credits: -credits }, $set: { updatedAt: new Date() } },
      { new: true }
    );

    const newBalance = updatedUser ? updatedUser.credits : (currentBalance - credits);
    store.updateUserCredits(userId, newBalance);

    const tx = store.addCreditTransaction({
      userId,
      type,
      operation,
      credits: -credits,
      referenceId: referenceId || 'ref_' + Date.now(),
      balanceBefore: currentBalance,
      balanceAfter: newBalance,
      status: 'success'
    });

    console.log(`[Credit Ledger] Atomically deducted ${credits} credits for user "${userId}". (${currentBalance} -> ${newBalance}).`);
    return {
      success: true,
      transaction: tx,
      balance: newBalance,
      credits: newBalance
    };
  }

  // Fallback to local store atomic update if MongoDB is disconnected
  const user = store.getUser(userId);

  // Admin role is completely exempt from credit charges
  if (user && user.role === 'admin') {
    console.log(`[Credit Ledger] User "${userId}" has role=admin. Exempt from credit charge (${credits} credits skipped).`);
    return {
      success: true,
      deducted: 0,
      balance: 999999,
      credits: 999999,
      isAdminExempt: true,
      message: 'Admin account is exempt from credit deduction.'
    };
  }

  // Deduplication check: Prevent double charging on refresh or duplicate requests
  if (referenceId) {
    const recentTx = store.getCreditTransactions(userId).find(tx => 
      tx.referenceId === referenceId && 
      tx.type === type && 
      (new Date() - new Date(tx.createdAt)) < 5 * 60 * 1000
    );
    if (recentTx) {
      console.log(`[Credit Ledger] Deduplication: Operation already charged in tx "${recentTx.transactionId}" for ref "${referenceId}". Skipping.`);
      return {
        success: true,
        transaction: recentTx,
        balance: user.credits,
        credits: user.credits,
        isDuplicate: true
      };
    }
  }

  const currentBalance = user ? (user.credits || 0) : 0;
  if (currentBalance < credits) {
    throw new Error(`Insufficient credits. Required: ${credits}, Available: ${currentBalance}. Please top up your credits to proceed.`);
  }

  const newBalance = currentBalance - credits;
  store.updateUserCredits(userId, newBalance);

  const tx = store.addCreditTransaction({
    userId,
    type,
    operation,
    credits: -credits,
    referenceId: referenceId || 'ref_' + Date.now(),
    balanceBefore: currentBalance,
    balanceAfter: newBalance,
    status: 'success'
  });

  console.log(`[Credit Ledger] Deducted ${credits} credits for user "${userId}". (${currentBalance} -> ${newBalance}). Tx: ${tx.transactionId}`);
  return {
    success: true,
    transaction: tx,
    balance: newBalance,
    credits: newBalance
  };
};

/**
 * Refund credits in case of an upstream operation failure
 */
const refundCredits = async ({ userId = 'user_default', credits, reason, referenceId }) => {
  const user = store.getUser(userId);
  const currentBalance = user.credits || 0;
  const newBalance = currentBalance + credits;
  store.updateUserCredits(userId, newBalance);

  const tx = store.addCreditTransaction({
    userId,
    type: 'refund',
    operation: `Refund: ${reason || 'Failed Operation'}`,
    credits: +credits,
    referenceId: referenceId || 'refund_' + Date.now(),
    balanceBefore: currentBalance,
    balanceAfter: newBalance,
    status: 'refunded'
  });

  console.log(`[Credit Ledger] Refunded ${credits} credits to user "${userId}". (${currentBalance} -> ${newBalance}). Reason: ${reason}`);
  return {
    success: true,
    transaction: tx,
    balance: newBalance
  };
};

/**
 * Get current balance and transaction history
 */
const getBalanceAndHistory = (userId = 'user_default') => {
  const user = store.getUser(userId);
  const transactions = store.getCreditTransactions(userId);
  return {
    userId,
    currentCredits: user.credits || 0,
    credits: user.credits || 0,
    role: user.role || 'student',
    transactions
  };
};

module.exports = {
  PRICING,
  estimateCost,
  deductCredits,
  refundCredits,
  getBalanceAndHistory
};
