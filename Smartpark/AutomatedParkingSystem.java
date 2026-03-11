import java.util.*;

// CO2 — Abstract Data Type (ADT) : Vehicle

class Vehicle {
    String vehicleNumber;  
    String type;           
    long   entryTime;      
    String entryTimeStr;   
    String city;           
    String location;    

    // CO2 — Constructor : initializes ADT fields (like inserting into a structure)
    Vehicle(String vehicleNumber, String type, String city, String location) {
        this.vehicleNumber = vehicleNumber;
        this.type          = type;
        this.city          = city;
        this.location      = location;
        // CO1 
        this.entryTime    = System.currentTimeMillis();
        this.entryTimeStr = new Date(this.entryTime).toString();
    }
}


class ParkingLocation {
    String name;
    int    totalSlots;
    ArrayList<Vehicle> parkedVehicles = new ArrayList<>();

    // CO3 — PriorityQueue (Min-Heap) : VIP waiting queue
    PriorityQueue<Vehicle> vipQueue = new PriorityQueue<>(
            Comparator.comparing(v -> v.entryTime));

    Queue<Vehicle> waitingQueue = new LinkedList<>();

    ParkingLocation(String name, int totalSlots) {
        this.name       = name;
        this.totalSlots = totalSlots;
    }

    // CO1 — availableSlots() 
    int availableSlots() {
        return totalSlots - parkedVehicles.size();
    }
}

// CO5, CO6 — Main Application Class

public class AutomatedParkingSystem {

    // CO4 — Nested HashMap : city name → (location name → ParkingLocation)
    static HashMap<String, HashMap<String, ParkingLocation>> cityMap = new HashMap<>();
    static HashMap<String, Vehicle> vehicleMap = new HashMap<>();

    // CO1 — LINEAR SEARCH
    static Vehicle linearSearch(ArrayList<Vehicle> list, String number) {
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i).vehicleNumber.equalsIgnoreCase(number)) {
                return list.get(i);
            }
        }
        return null; 
    }

    // CO1 — BUBBLE SORT
    static void bubbleSort(ArrayList<Vehicle> list) {
        int n = list.size();
        for (int i = 0; i < n - 1; i++) {
            for (int j = 0; j < n - i - 1; j++) {
                if (list.get(j).entryTime > list.get(j + 1).entryTime) {
                    Vehicle temp = list.get(j);
                    list.set(j, list.get(j + 1));
                    list.set(j + 1, temp);
                }
            }
        }
    }

    // CO1 — BINARY SEARCH
    static Vehicle binarySearch(ArrayList<Vehicle> list, long targetTime) {
        int low  = 0;
        int high = list.size() - 1;

        // CO1 — divide and conquer approach 
        while (low <= high) {
            int mid = (low + high) / 2; 

            if (list.get(mid).entryTime == targetTime) {
                return list.get(mid); 
            } else if (list.get(mid).entryTime < targetTime) {
                low = mid + 1;  
            } else {
                high = mid - 1; 
            }
        }
        return null;
    }

    static void initializeData() {
        // CO4 — HashMap.put() — O(1) for each insertion
        addCity("Hyderabad", new String[]{"Ameerpet", "Banjara Hills", "Hitech City", "Madhapur"});
        addCity("Bangalore", new String[]{"Whitefield", "MG Road", "Electronic City", "Koramangala"});
        addCity("Chennai",   new String[]{"T Nagar", "Velachery", "Anna Nagar"});
        addCity("Mumbai",    new String[]{"Andheri", "Bandra", "Dadar"});
        addCity("Delhi",     new String[]{"Connaught Place", "Saket", "Dwarka"});
        addCity("Vizag",     new String[]{"RK Beach", "MVP Colony", "Gajuwaka"});
        addCity("Pune",      new String[]{"Hinjewadi", "Kothrud", "Viman Nagar"});
    }

    static void addCity(String cityName, String[] locations) {
        HashMap<String, ParkingLocation> locationMap = new HashMap<>();
        for (String loc : locations) {
            locationMap.put(loc, new ParkingLocation(loc, 5));
        }
        cityMap.put(cityName, locationMap);
    }

    // CO5 — Helper : city selection menu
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
        String city     = selectCity(sc);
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
            System.out.println("✅ Parked Successfully.");
            System.out.println("Entry Time      : " + v.entryTimeStr);
            System.out.println("Available Slots : " + loc.availableSlots());
        } else {
            if (type.equalsIgnoreCase("VIP")) {
                // CO3 — PriorityQueue.add() — O(log n) — inserted into min-heap
                loc.vipQueue.add(v);
                System.out.println("⭐ VIP added to waiting queue at " + v.entryTimeStr);
            } else {
                // CO3 — Queue (LinkedList).add() — O(1) — FIFO insertion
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
        System.out.println("Parking Duration: " + durationMinutes
                + " minutes and " + (durationSeconds % 60) + " seconds");

        allocateNext(loc);
    }

    // CO3 — allocateNext()
    // VIP PriorityQueue processed first, then regular Queue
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
            
            next.entryTime    = System.currentTimeMillis();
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

        System.out.println("\n===== Vehicle Details =====");
        System.out.println("Number   : " + v.vehicleNumber);
        System.out.println("Type     : " + v.type);
        System.out.println("City     : " + v.city);
        System.out.println("Location : " + v.location);
        System.out.println("Entry Time: " + v.entryTimeStr);

        // CO1 — O(1) arithmetic — duration calculation
        long durationMillis  = System.currentTimeMillis() - v.entryTime;
        long durationSeconds = durationMillis / 1000;
        long durationMinutes = durationSeconds / 60;
        long durationHours   = durationMinutes / 60;

        System.out.println("Total Time Parked: " + durationMinutes
                + " minutes and " + (durationSeconds % 60)
                + " seconds (" + durationHours + " hours)");
    }

    public static void main(String[] args) {

        // CO5 — initialize all data into HashMaps
        initializeData();
        Scanner sc = new Scanner(System.in);

        int choice;

        // CO6 — do-while loop keeps the program running until user exits
        do {
            System.out.println("\n========================================");
            System.out.println("   AUTOMATED PARKING SLOT ALLOCATION   ");
            System.out.println("        AND MONITORING SYSTEM           ");
            System.out.println("========================================");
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
                    System.out.println("🚀 System Closed. Thank you!");
                    break;
                default:
                    System.out.println("❌ Invalid choice! Please enter 1-4.");
            }

        } while (choice != 4); 

        sc.close();
    }
}
