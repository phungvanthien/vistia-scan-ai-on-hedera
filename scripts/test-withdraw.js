const hre = require("hardhat");

async function main() {
  console.log("💰 Testing Withdrawal Function...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Testing with account:", deployer.address);

  // Contract address
  const contractAddress = "0x2afC3e9Be4Ea8a118a29a203873b2305809bF68C";
  
  // Get contract instance
  const DonateContract = await hre.ethers.getContractFactory("DonateContract");
  const donate = DonateContract.attach(contractAddress);
  
  console.log("📋 Contract Address:", contractAddress);
  
  // Check current state
  console.log("\n📊 Current Contract State");
  console.log("=========================");
  
  const owner = await donate.owner();
  const contractBalance = await donate.getContractBalance();
  const totalDonations = await donate.totalDonations();
  
  console.log("  Owner:", owner);
  console.log("  Contract Balance:", contractBalance.toString());
  console.log("  Total Donations:", totalDonations.toString());
  
  // Check if we can withdraw
  if (owner !== deployer.address) {
    console.log("❌ You are not the owner, cannot withdraw");
    return;
  }
  
  if (contractBalance === 0n) {
    console.log("⚠️ Contract has no balance to withdraw");
    return;
  }
  
  // Try to withdraw a small amount
  console.log("\n💸 Testing Withdrawal");
  console.log("====================");
  
  // Withdraw 1 wei (smallest possible amount)
  const withdrawAmount = 1n;
  
  console.log("  Attempting to withdraw:", withdrawAmount.toString(), "wei");
  console.log("  Current balance:", contractBalance.toString(), "wei");
  
  try {
    const tx = await donate.withdrawFunds(withdrawAmount, {
      gasLimit: 200000
    });
    
    console.log("  ⏳ Waiting for withdrawal transaction...");
    await tx.wait();
    
    console.log("  ✅ Withdrawal successful!");
    console.log("  🔗 Transaction Hash:", tx.hash);
    
    // Check new balance
    const newBalance = await donate.getContractBalance();
    console.log("  📊 New contract balance:", newBalance.toString(), "wei");
    
  } catch (error) {
    console.error("  ❌ Withdrawal failed:", error.message);
    
    // Try to understand the error
    if (error.message.includes("Insufficient balance")) {
      console.log("  💡 Error: Trying to withdraw more than available balance");
    } else if (error.message.includes("Only owner")) {
      console.log("  💡 Error: Only owner can withdraw");
    } else {
      console.log("  💡 Error: Unknown error occurred");
    }
  }
  
  console.log("\n🎉 Withdrawal testing completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Testing failed:", error);
    process.exit(1);
  });
