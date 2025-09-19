import { db } from "./storage";
import { sectors, ctfSessions } from "../shared/schema";

// Seed the database with initial CTF sectors and session
async function seedDatabase() {
  console.log("🌱 Seeding database...");

  try {
    // Create a default CTF session
    const session = await db.insert(ctfSessions).values({
      name: "Nexus City Breach",
      description: "Hack into the cyberpunk city grid and capture all sectors",
      isActive: true,
      maxParticipants: 100,
    }).returning();

    console.log(`✓ Created CTF session: ${session[0].name}`);

    // Generate 64 sectors in 8x8 grid
    const sectorData = [];
    const gridSize = 8;

    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        const sectorId = `S${x.toString().padStart(2, '0')}_${z.toString().padStart(2, '0')}`;
        
        // Determine difficulty based on position (center is harder)
        const centerDistance = Math.abs(x - 3.5) + Math.abs(z - 3.5);
        let difficulty = "easy";
        let points = 100;
        
        if (centerDistance < 2) {
          difficulty = "hard";
          points = 300;
        } else if (centerDistance < 4) {
          difficulty = "medium";
          points = 200;
        }

        // Generate diverse flags for each sector
        const flagTypes = [
          `flag{neural_${sectorId.toLowerCase()}}`,
          `ctf{sector_${x}_${z}_breach}`,
          `flag{grid_node_${x}${z}}`,
          `nexus{cyber_district_${sectorId}}`,
          `flag{quantum_${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}}`,
          `ctf{matrix_cell_${x}x${z}}`,
          `flag{digital_realm_${sectorId.replace('_', '')}}`,
          `nexus{hack_${x}${z}_complete}`,
        ];

        const flag = flagTypes[Math.floor(Math.random() * flagTypes.length)];

        sectorData.push({
          id: sectorId,
          name: `District ${sectorId.replace('_', '-')}`,
          flag,
          difficulty: difficulty as "easy" | "medium" | "hard",
          description: `Cyberpunk district in sector ${sectorId}. ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} security level.`,
          points,
          isActive: true,
        });
      }
    }

    // Insert all sectors
    await db.insert(sectors).values(sectorData);
    console.log(`✓ Created ${sectorData.length} CTF sectors`);

    console.log("✅ Database seeding completed successfully!");
    console.log("\nSample flags for testing:");
    console.log(`- ${sectorData[0].flag}`);
    console.log(`- ${sectorData[10].flag}`);
    console.log(`- ${sectorData[20].flag}`);
    console.log("\n🎯 CTF is ready to begin!");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

// Run seeding if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().then(() => process.exit(0));
}

export { seedDatabase };