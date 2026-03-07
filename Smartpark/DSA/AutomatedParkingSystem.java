import java.util.*;

// CO2: Abstract Data Types (ADT) using arrays and linked lists
class Vehicle {
    String vehicleNumber;
    String type;
    long entryTime; // raw timestamp
    String entryTimeStr; // formatted human-readable entry time
    String city;
    String location;

    Vehicle(String vehicleNumber, String type, String city, String location) {
        this.vehicleNumber = vehicleNumber;
        this.type = type;
        this.city = city;
        this.location = location;

        // Store both raw timestamp and formatted entry time when parked
        this.entryTime = System.currentTimeMillis();
        this.entryTimeStr = new Date(this.entryTime).toString();
    }
}

// CO2: ADT implementation with ArrayList, Queue, PriorityQueue
class ParkingLocation {
    String name;
    int totalSlots;

    ArrayList<Vehicle> parkedVehicles = new ArrayList<>(); // CO2
    PriorityQueue<Vehicle> vipQueue = new PriorityQueue<>(Comparator.comparing(v -> v.entryTime)); // CO3
    Queue<Vehicle> waitingQueue = new LinkedList<>(); // CO3

    ParkingLocation(String name, int totalSlots) {
        this.name = name;
        this.totalSlots = totalSlots;
    }

    int availableSlots() {
        return totalSlots - parkedVehicles.size();
    }
}

public class AutomatedParkingSystem {

    static HashMap<String, HashMap<String, ParkingLocation>> cityMap = new HashMap<>(); // CO4
    static HashMap<String, Vehicle> vehicleMap = new HashMap<>(); // CO4

    static void initializeData() {
        addCity("Hyderabad", new String[] { "Ameerpet", "Banjara Hills", "Hitech City", "Madhapur" });
        addCity("Bangalore", new String[] { "Whitefield", "MG Road", "Electronic City", "Koramangala" });
        addCity("Chennai", new String[] { "T Nagar", "Velachery", "Anna Nagar" });
        addCity("Mumbai", new String[] { "Andheri", "Bandra", "Dadar" });
        addCity("Delhi", new String[] { "Connaught Place", "Saket", "Dwarka" });
        addCity("Vizag", new String[] { "RK Beach", "MVP Colony", "Gajuwaka" });
        addCity("Pune", new String[] { "Hinjewadi", "Kothrud", "Viman Nagar" });
    }

    static void addCity(String cityName, String[] locations) {
        HashMap<String, ParkingLocation> locationMap = new HashMap<>();
        for (String loc : locations) {
            locationMap.put(loc, new ParkingLocation(loc, 5));
        }
        cityMap.put(cityName, locationMap);
    }

    static String selectCity(Scanner sc) {
        List<String> cityList = new ArrayList<>(cityMap.keySet());
        System.out.println("\nSelect City:");
        for (int i = 0; i < cityList.size(); i++) {
            System.out.println((i + 1) + ". " + cityList.get(i));
        }
        int choice = sc.nextInt();
        sc.nextLine();
        return cityList.get(choice - 1);
    }

    static String selectLocation(Scanner sc, String city) {
        List<String> locationList = new ArrayList<>(cityMap.get(city).keySet());
        System.out.println("\nSelect Location:");
        for (int i = 0; i < locationList.size(); i++) {
            System.out.println((i + 1) + ". " + locationList.get(i));
        }
        int choice = sc.nextInt();
        sc.nextLine();
        return locationList.get(choice - 1);
    }

    static void parkVehicle(Scanner sc) {
        String city = selectCity(sc);
        String location = selectLocation(sc, city);

        System.out.print("Enter Vehicle Number: ");
        String number = sc.nextLine();

        if (vehicleMap.containsKey(number)) {
            System.out.println("❌ Vehicle already parked.");
            return;
        }

        System.out.print("Enter Type (VIP/Regular): ");
        String type = sc.nextLine();

        ParkingLocation loc = cityMap.get(city).get(location);
        Vehicle v = new Vehicle(number, type, city, location);

        if (loc.availableSlots() > 0) {
            loc.parkedVehicles.add(v);
            vehicleMap.put(number, v);

            // ✅ Store and display the entry time when parked
            System.out.println("✅ Parked Successfully.");
            System.out.println("Entry Time: " + v.entryTimeStr);
            System.out.println("Available Slots: " + loc.availableSlots());
        } else {
            if (type.equalsIgnoreCase("VIP")) {
                loc.vipQueue.add(v);
                System.out.println("⭐ VIP added to waiting queue at " + v.entryTimeStr);
            } else {
                loc.waitingQueue.add(v);
                System.out.println("➡ Regular added to waiting queue at " + v.entryTimeStr);
            }
        }
    }

    static void removeVehicle(Scanner sc) {
        System.out.print("Enter Vehicle Number: ");
        String number = sc.nextLine();

        if (!vehicleMap.containsKey(number)) {
            System.out.println("❌ Vehicle not found.");
            return;
        }

        Vehicle v = vehicleMap.get(number);
        ParkingLocation loc = cityMap.get(v.city).get(v.location);

        loc.parkedVehicles.remove(v);
        vehicleMap.remove(number);

        long durationSeconds = (System.currentTimeMillis() - v.entryTime) / 1000;
        long durationMinutes = durationSeconds / 60;
        System.out.println("✅ Vehicle removed.");
        System.out.println(
                "Parking Duration: " + durationMinutes + " minutes and " + (durationSeconds % 60) + " seconds");

        allocateNext(loc);
    }

    static void allocateNext(ParkingLocation loc) {
        Vehicle next = null;
        if (!loc.vipQueue.isEmpty()) {
            next = loc.vipQueue.poll();
            System.out.println("⭐ VIP Allocated: " + next.vehicleNumber);
        } else if (!loc.waitingQueue.isEmpty()) {
            next = loc.waitingQueue.poll();
            System.out.println("➡ Regular Allocated: " + next.vehicleNumber);
        }
        if (next != null) {
            // Update entry time to when they actually got the slot
            next.entryTime = System.currentTimeMillis();
            next.entryTimeStr = new Date(next.entryTime).toString();

            loc.parkedVehicles.add(next);
            vehicleMap.put(next.vehicleNumber, next);
        }
    }

    static void trackVehicle(Scanner sc) {
        System.out.print("Enter Vehicle Number: ");
        String number = sc.nextLine();

        if (!vehicleMap.containsKey(number)) {
            System.out.println("❌ Vehicle not found.");
            return;
        }

        Vehicle v = vehicleMap.get(number);

        System.out.println("\nVehicle Details:");
        System.out.println("Number   : " + v.vehicleNumber);
        System.out.println("Type     : " + v.type);
        System.out.println("City     : " + v.city);
        System.out.println("Location : " + v.location);

        // Show stored entry time
        System.out.println("Entry Time: " + v.entryTimeStr);

        // Calculate total time parked
        long durationMillis = System.currentTimeMillis() - v.entryTime;
        long durationSeconds = durationMillis / 1000;
        long durationMinutes = durationSeconds / 60;
        long durationHours = durationMinutes / 60;

        System.out.println("Total Time Parked: " + durationMinutes + " minutes and " + (durationSeconds % 60)
                + " seconds (" + durationHours + " hours)");
    }

    public static void main(String[] args) {
        initializeData();
        Scanner sc = new Scanner(System.in);

        int choice;
        do {
            System.out.println("\n===== SMART PARKING SYSTEM =====");
            System.out.println("1. Park Vehicle");
            System.out.println("2. Remove Vehicle");
            System.out.println("3. Track Vehicle");
            System.out.println("4. Exit");

            System.out.print("Enter choice: ");
            choice = sc.nextInt();
            sc.nextLine();

            switch (choice) {
                case 1:
                    parkVehicle(sc);
                    break;
                case 2:
                    removeVehicle(sc);
                    break;
                case 3:
                    trackVehicle(sc);
                    break;
                case 4:
                    System.out.println("🚀 System Closed.");
                    break;
                default:
                    System.out.println("❌ Invalid choice!");
            }
        } while (choice != 4);

        sc.close();
    }
}