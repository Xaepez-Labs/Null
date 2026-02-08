// Mock Search Verification
const mockDb = [
  { id: 1, title: "Gravity Test", status: "PENDING" },
  { id: 2, title: "Quantum Leap", status: "COMPLETED" },
  { id: 3, title: "Dark Matter", status: "PENDING" }
];

function testSearchLogic(query: string, status?: string) {
  return mockDb.filter(exp => {
    const matchesQuery = !query || exp.title.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = !status || exp.status === status;
    return matchesQuery && matchesStatus;
  });
}

async function runSearchTest() {
  console.log("Starting Search Logic Verification...");
  
  const res1 = testSearchLogic("Gravity");
  if (res1.length === 1 && res1[0].title === "Gravity Test") {
      console.log("✅ Search by Title Verified");
  } else {
      console.error("❌ Search by Title Failed");
  }

  const res2 = testSearchLogic("", "PENDING");
  if (res2.length === 2) {
      console.log("✅ Filter by Status Verified");
  } else {
      console.error("❌ Filter by Status Failed");
  }
}

runSearchTest();
