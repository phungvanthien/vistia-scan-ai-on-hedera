const hre = require("hardhat");

async function main() {
  console.log("🧪 Starting basic contract testing...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Testing with account:", deployer.address);

  // Contract address
  const contractAddress = "0x2afC3e9Be4Ea8a118a29a203873b2305809bF68C";
  
  // Get contract instance
  const DonateContract = await hre.ethers.getContractFactory("DonateContract");
  const donate = DonateContract.attach(contractAddress);
  
  console.log("📋 Contract Address:", contractAddress);
  
  // Test basic view functions
  console.log("\n📊 Testing View Functions");
  console.log("=========================");
  
  try {
    const owner = await donate.owner();
    console.log("✅ Owner:", owner);
    
    const totalDonations = await donate.totalDonations();
    console.log("✅ Total Donations:", totalDonations.toString());
    
    const donorCount = await donate.donorCount();
    console.log("✅ Donor Count:", donorCount.toString());
    
    const contractBalance = await donate.getContractBalance();
    console.log("✅ Contract Balance:", contractBalance.toString());
    
    const stats = await donate.getDonationStats();
    console.log("✅ Donation Stats:", {
      totalDonations: stats[0].toString(),
      donorCount: stats[1].toString(),
      contractBalance: stats[2].toString()
    });
    
    const donors = await donate.getAllDonors();
    console.log("✅ All Donors:", donors);
    
    const myDonations = await donate.donationsByAddress(deployer.address);
    console.log("✅ My Donations:", myDonations.toString());
    
    console.log("\n🎉 All view functions working correctly!");
    
  } catch (error) {
    console.error("❌ Error testing view functions:", error.message);
  }
  
  // Test donation function
  console.log("\n💝 Testing Donation Function");
  console.log("============================");
  
  const donationAmount = hre.ethers.parseEther("1"); // 1 HBAR for testing
  const message = "Test donation";
  
  try {
    console.log("  Sending donation of", hre.ethers.formatEther(donationAmount), "HBAR...");
    
    const tx = await donate.donate(message, {
      value: donationAmount,
      gasLimit: 150000
    });
    
    console.log("  ⏳ Waiting for transaction...");
    await tx.wait();
    
    console.log("  ✅ Donation successful!");
    console.log("  🔗 TX Hash:", tx.hash);
    
    // Check updated stats
    const newStats = await donate.getDonationStats();
    console.log("  📊 Updated Stats:");
    console.log("    Total:", hre.ethers.formatEther(newStats[0]), "HBAR");
    console.log("    Donors:", newStats[1].toString());
    console.log("    Balance:", hre.ethers.formatEther(newStats[2]), "HBAR");
    
  } catch (error) {
    console.error("  ❌ Donation failed:", error.message);
  }
  
  console.log("\n🎉 Basic testing completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Testing failed:", error);
    process.exit(1);
  });
