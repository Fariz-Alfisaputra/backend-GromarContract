ALTER TABLE "ContractRequest"
  ADD COLUMN "buyerNotes" TEXT,
  ADD COLUMN "buyerSignedAt" TIMESTAMP(3),
  ADD COLUMN "companyName" TEXT,
  ADD COLUMN "contractNumber" TEXT,
  ADD COLUMN "documentUrl" TEXT,
  ADD COLUMN "nibOrNik" TEXT,
  ADD COLUMN "picContact" TEXT,
  ADD COLUMN "sellerSignedAt" TIMESTAMP(3),
  ADD COLUMN "supplyDuration" TEXT;
