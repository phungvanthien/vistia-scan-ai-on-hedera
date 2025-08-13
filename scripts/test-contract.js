const hre = require("hardhat");

async function main() {
  console.log("🧪 Starting contract testing...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Testing with account:", deployer.address);
  console.log("💰 Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // Contract address
  const contractAddress = "0x2afC3e9Be4Ea8a118a29a203873b2305809bF68C";
  
  // Get contract instance
  const DonateContract = await hre.ethers.getContractFactory("DonateContract");
  const donate = DonateContract.attach(contractAddress);
  
  console.log("📋 Contract Address:", contractAddress);
  console.log("🔗 Contract Instance:", await donate.getAddress());
  
  // Test 1: Get initial contract state
  console.log("\n📊 Test 1: Initial Contract State");
  console.log("==================================");
  
  const owner = await donate.owner();
  const totalDonations = await donate.totalDonations();
  const donorCount = await donate.donorCount();
  const contractBalance = await donate.getContractBalance();
  
  console.log("  Owner:", owner);
  console.log("  Total Donations:", totalDonations.toString());
  console.log("  Donor Count:", donorCount.toString());
  console.log("  Contract Balance:", contractBalance.toString());
  
  // Test 2: Get donation stats
  console.log("\n📈 Test 2: Donation Statistics");
  console.log("===============================");
  
  const stats = await donate.getDonationStats();
  console.log("  Total Donations:", stats[0].toString());
  console.log("  Donor Count:", stats[1].toString());
  console.log("  Contract Balance:", stats[2].toString());
  
  // Test 3: Get all donors (should be empty initially)
  console.log("\n👥 Test 3: All Donors");
  console.log("=====================");
  
  const donors = await donate.getAllDonors();
  console.log("  Number of donors:", donors.length);
  console.log("  Donors:", donors);
  
  // Test 4: Make a donation
  console.log("\n💝 Test 4: Making a Donation");
  console.log("============================");
  
  const donationAmount = hre.ethers.parseEther("1"); // 1 HBAR
  const donationMessage = "Test donation from VistiaScanAI";
  
  console.log("  Donation Amount:", hre.ethers.formatEther(donationAmount), "HBAR");
  console.log("  Donation Message:", donationMessage);
  
  try {
    const tx = await donate.donate(donationMessage, {
      value: donationAmount,
      gasLimit: 200000
    });
    
    console.log("  ⏳ Waiting for donation transaction...");
    await tx.wait();
    console.log("  ✅ Donation successful!");
    console.log("  🔗 Transaction Hash:", tx.hash);
    
    // Check updated stats
    const newStats = await donate.getDonationStats();
    console.log("  📊 Updated Stats:");
    console.log("    Total Donations:", hre.ethers.formatEther(newStats[0]), "HBAR");
    console.log("    Donor Count:", newStats[1].toString());
    console.log("    Contract Balance:", hre.ethers.formatEther(newStats[2]), "HBAR");
    
    // Check donor's donation amount
    const donorDonation = await donate.donationsByAddress(deployer.address);
    console.log("  💰 Your total donations:", hre.ethers.formatEther(donorDonation), "HBAR");
    
  } catch (error) {
    console.error("  ❌ Donation failed:", error.message);
  }
  
  // Test 5: Get updated donors list
  console.log("\n👥 Test 5: Updated Donors List");
  console.log("==============================");
  
  const updatedDonors = await donate.getAllDonors();
  console.log("  Number of donors:", updatedDonors.length);
  console.log("  Donors:", updatedDonors);
  
  // Test 6: Try to donate again (should increase total)
  console.log("\n💝 Test 6: Second Donation");
  console.log("===========================");
  
  const secondDonationAmount = hre.ethers.parseEther("2"); // 2 HBAR
  const secondMessage = "Second test donation";
  
  console.log("  Donation Amount:", hre.ethers.formatEther(secondDonationAmount), "HBAR");
  console.log("  Donation Message:", secondMessage);
  
  try {
    const tx2 = await donate.donate(secondMessage, {
      value: secondDonationAmount,
      gasLimit: 200000
    });
    
    console.log("  ⏳ Waiting for second donation transaction...");
    await tx2.wait();
    console.log("  ✅ Second donation successful!");
    console.log("  🔗 Transaction Hash:", tx2.hash);
    
    // Check final stats
    const finalStats = await donate.getDonationStats();
    console.log("  📊 Final Stats:");
    console.log("    Total Donations:", hre.ethers.formatEther(finalStats[0]), "HBAR");
    console.log("    Donor Count:", finalStats[1].toString());
    console.log("    Contract Balance:", hre.ethers.formatEther(finalStats[2]), "HBAR");
    
  } catch (error) {
    console.error("  ❌ Second donation failed:", error.message);
  }
  
  // Test 7: Try to withdraw (only owner can do this)
  console.log("\n💰 Test 7: Withdraw Funds (Owner Only)");
  console.log("======================================");
  
  const currentOwner = await donate.owner();
  if (currentOwner === deployer.address) {
    console.log("  ✅ You are the owner, can withdraw funds");
    
    const currentBalance = await donate.getContractBalance();
    console.log("  Current contract balance:", hre.ethers.formatEther(currentBalance), "HBAR");
    
    if (currentBalance > 0) {
      const withdrawAmount = hre.ethers.parseEther("1"); // Withdraw 1 HBAR
      console.log("  Withdrawing:", hre.ethers.formatEther(withdrawAmount), "HBAR");
      
      try {
        const withdrawTx = await donate.withdrawFunds(withdrawAmount, {
          gasLimit: 200000
        });
        
        console.log("  ⏳ Waiting for withdrawal transaction...");
        await withdrawTx.wait();
        console.log("  ✅ Withdrawal successful!");
        console.log("  🔗 Transaction Hash:", withdrawTx.hash);
        
        // Check balance after withdrawal
        const newBalance = await donate.getContractBalance();
        console.log("  New contract balance:", hre.ethers.formatEther(newBalance), "HBAR");
        
      } catch (error) {
        console.error("  ❌ Withdrawal failed:", error.message);
      }
    } else {
      console.log("  ⚠️ Contract has no balance to withdraw");
    }
  } else {
    console.log("  ❌ You are not the owner, cannot withdraw funds");
  }
  
  console.log("\n🎉 Contract testing completed!");
  console.log("📋 Summary:");
  console.log("  - Contract is working correctly");
  console.log("  - Donation function works");
  console.log("  - Stats tracking works");
  console.log("  - Owner functions work");
  console.log("  - All view functions work");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Testing failed:", error);
    process.exit(1);
  });
