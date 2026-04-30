#include <iostream>
#include <queue>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

class Patient {
public:
    int id;
    string name;
    string doctor;
    string timeSlot;
    int priority; 
    // Emergency = 1, Normal = 2

    Patient(int id, string name, string doctor, string timeSlot, int priority) {
        this->id = id;
        this->name = name;
        this->doctor = doctor;
        this->timeSlot = timeSlot;
        this->priority = priority;
    }
};

struct ComparePriority {
    bool operator()(Patient a, Patient b) {
        return a.priority > b.priority;
    }
};

class SchedulingEngine {
private:
    queue<Patient> normalQueue;
    priority_queue<Patient, vector<Patient>, ComparePriority> emergencyQueue;
    unordered_map<string, bool> bookedSlots;
    vector<Patient> allAppointments;

public:

    string makeSlotKey(string doctor, string timeSlot) {
        return doctor + "_" + timeSlot;
    }

    void bookAppointment(Patient p) {
        string key = makeSlotKey(p.doctor, p.timeSlot);

        if (bookedSlots[key]) {
            cout << "\nSlot already booked for Dr. " << p.doctor
                 << " at " << p.timeSlot << endl;
            return;
        }

        bookedSlots[key] = true;
        allAppointments.push_back(p);

        if (p.priority == 1) {
            emergencyQueue.push(p);
            cout << "\nEmergency appointment added for " << p.name << endl;
        } else {
            normalQueue.push(p);
            cout << "\nNormal appointment added for " << p.name << endl;
        }
    }

    void displayEmergencyQueue() {
        priority_queue<Patient, vector<Patient>, ComparePriority> temp = emergencyQueue;

        cout << "\n--- Emergency Priority Queue ---\n";

        if (temp.empty()) {
            cout << "No emergency patients.\n";
            return;
        }

        while (!temp.empty()) {
            Patient p = temp.top();
            temp.pop();

            cout << "Patient: " << p.name
                 << " | Doctor: " << p.doctor
                 << " | Slot: " << p.timeSlot
                 << " | Priority: Emergency\n";
        }
    }

    void displayNormalQueue() {
        queue<Patient> temp = normalQueue;

        cout << "\n--- Normal Waiting Queue ---\n";

        if (temp.empty()) {
            cout << "No normal patients.\n";
            return;
        }

        while (!temp.empty()) {
            Patient p = temp.front();
            temp.pop();

            cout << "Patient: " << p.name
                 << " | Doctor: " << p.doctor
                 << " | Slot: " << p.timeSlot
                 << " | Priority: Normal\n";
        }
    }

    void displaySortedAppointments() {
        sort(allAppointments.begin(), allAppointments.end(),
            [](Patient a, Patient b) {
                return a.timeSlot < b.timeSlot;
            }
        );

        cout << "\n--- Appointments Sorted by Time ---\n";

        for (Patient p : allAppointments) {
            cout << "Patient: " << p.name
                 << " | Doctor: " << p.doctor
                 << " | Slot: " << p.timeSlot
                 << " | Type: " << (p.priority == 1 ? "Emergency" : "Normal")
                 << endl;
        }
    }

    void searchDoctorSlot(string doctor, string timeSlot) {
        string key = makeSlotKey(doctor, timeSlot);

        cout << "\n--- Hash Map Slot Search ---\n";

        if (bookedSlots[key]) {
            cout << "Dr. " << doctor << " is already booked at " << timeSlot << endl;
        } else {
            cout << "Dr. " << doctor << " is available at " << timeSlot << endl;
        }
    }
};

int main() {
    SchedulingEngine engine;

    Patient p1(1, "Krishna Kumar", "Amit", "10:00 - 10:30", 2);
    Patient p2(2, "Riya Singh", "Amit", "10:30 - 11:00", 1);
    Patient p3(3, "Rahul Verma", "Neha", "11:00 - 11:30", 2);
    Patient p4(4, "Anjali", "Amit", "10:30 - 11:00", 1);

    engine.bookAppointment(p1);
    engine.bookAppointment(p2);
    engine.bookAppointment(p3);

    // Duplicate slot test
    engine.bookAppointment(p4);

    engine.displayEmergencyQueue();
    engine.displayNormalQueue();
    engine.displaySortedAppointments();

    engine.searchDoctorSlot("Amit", "10:30 - 11:00");
    engine.searchDoctorSlot("Amit", "12:00 - 12:30");

    return 0;
}