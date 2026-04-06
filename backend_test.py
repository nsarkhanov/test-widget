import requests
import sys
import json
from datetime import datetime

class SmartRoomAPITester:
    def __init__(self, base_url="https://room-sensor-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.room_id = "room-6"

    def run_test(self, name, method, endpoint, expected_status, data=None, description=""):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        if description:
            print(f"   Description: {description}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    pass
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text[:200]}")

            return success, response.json() if response.status_code < 400 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test(
            "API Root",
            "GET",
            "",
            200,
            description="Check if API is accessible"
        )

    def test_get_room_data(self):
        """Test getting room data"""
        success, response = self.run_test(
            "Get Room Data",
            "GET",
            f"rooms/{self.room_id}",
            200,
            description="Fetch complete room data including thermostats, sensors, alerts"
        )
        
        if success:
            # Validate room data structure
            required_fields = ['room_id', 'name', 'floor', 'thermostats', 'air_quality_sensors', 'windows', 'alerts']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"⚠️  Warning: Missing fields in room data: {missing_fields}")
            else:
                print("✅ Room data structure is complete")
                
            # Check specific data values
            if response.get('name') == 'Room 6':
                print("✅ Room name is correct")
            if response.get('floor') == '2nd Floor':
                print("✅ Floor is correct")
            if len(response.get('thermostats', [])) > 0:
                print(f"✅ Found {len(response['thermostats'])} thermostat(s)")
            if len(response.get('alerts', [])) > 0:
                print(f"✅ Found {len(response['alerts'])} alert(s)")
                
        return success, response

    def test_update_thermostat(self):
        """Test updating thermostat settings"""
        # Test temperature update
        temp_success, temp_response = self.run_test(
            "Update Thermostat Temperature",
            "PUT",
            f"rooms/{self.room_id}/thermostats/thermo-1",
            200,
            data={"target_temp": 25.0},
            description="Update thermostat target temperature"
        )
        
        # Test mode update
        mode_success, mode_response = self.run_test(
            "Update Thermostat Mode",
            "PUT",
            f"rooms/{self.room_id}/thermostats/thermo-1",
            200,
            data={"mode": "cooling"},
            description="Update thermostat mode"
        )
        
        # Test auto mode toggle
        auto_success, auto_response = self.run_test(
            "Update Thermostat Auto Mode",
            "PUT",
            f"rooms/{self.room_id}/thermostats/thermo-1",
            200,
            data={"auto_mode": False},
            description="Toggle thermostat auto mode"
        )
        
        return temp_success and mode_success and auto_success

    def test_get_room_logs(self):
        """Test getting room activity logs"""
        success, response = self.run_test(
            "Get Room Logs",
            "GET",
            f"rooms/{self.room_id}/logs",
            200,
            description="Fetch room activity logs"
        )
        
        if success and isinstance(response, list):
            print(f"✅ Found {len(response)} log entries")
            if len(response) > 0:
                log_types = set(log.get('type') for log in response)
                print(f"✅ Log types: {list(log_types)}")
        
        return success

    def test_get_automations(self):
        """Test getting room automations"""
        success, response = self.run_test(
            "Get Room Automations",
            "GET",
            f"rooms/{self.room_id}/automations",
            200,
            description="Fetch room automations"
        )
        
        if success and isinstance(response, list):
            print(f"✅ Found {len(response)} automation(s)")
            enabled_count = sum(1 for auto in response if auto.get('enabled'))
            print(f"✅ {enabled_count} automation(s) enabled")
        
        return success, response

    def test_toggle_automation(self):
        """Test toggling automation enabled state"""
        # First get automations to find one to toggle
        get_success, automations = self.test_get_automations()
        if not get_success or not automations:
            print("❌ Cannot test automation toggle - no automations found")
            return False
            
        # Toggle first automation
        auto_id = automations[0]['id']
        current_state = automations[0]['enabled']
        new_state = not current_state
        
        success, response = self.run_test(
            "Toggle Automation",
            "PUT",
            f"rooms/{self.room_id}/automations/{auto_id}",
            200,
            data={"enabled": new_state},
            description=f"Toggle automation {auto_id} from {current_state} to {new_state}"
        )
        
        if success and response.get('enabled') == new_state:
            print(f"✅ Automation state changed to {new_state}")
        
        return success

    def test_get_room_config(self):
        """Test getting room device configuration"""
        success, response = self.run_test(
            "Get Room Config",
            "GET",
            f"rooms/{self.room_id}/config",
            200,
            description="Fetch current device configuration"
        )
        
        if success:
            # Validate config structure
            expected_fields = ['thermostats', 'windows', 'air_quality', 'occupancy', 'water_leak', 'noise']
            missing_fields = [field for field in expected_fields if field not in response]
            if missing_fields:
                print(f"⚠️  Warning: Missing config fields: {missing_fields}")
            else:
                print("✅ Config structure is complete")
                
            # Check config values are within limits
            limits = {
                'thermostats': 4, 'windows': 4, 'air_quality': 2, 
                'occupancy': 2, 'water_leak': 2, 'noise': 1
            }
            for field, max_val in limits.items():
                if field in response:
                    val = response[field]
                    if 0 <= val <= max_val:
                        print(f"✅ {field}: {val} (within 0-{max_val})")
                    else:
                        print(f"⚠️  {field}: {val} (outside 0-{max_val} range)")
        
        return success, response

    def test_configure_room_max_devices(self):
        """Test configuring room with maximum device counts"""
        max_config = {
            "thermostats": 4,
            "windows": 4,
            "air_quality": 2,
            "occupancy": 2,
            "water_leak": 2,
            "noise": 1
        }
        
        success, response = self.run_test(
            "Configure Room (Max Devices)",
            "POST",
            f"rooms/{self.room_id}/configure",
            200,
            data=max_config,
            description="Configure room with maximum device counts"
        )
        
        if success:
            # Verify the configuration was applied
            thermostats = response.get('thermostats', [])
            windows = response.get('windows', [])
            aq_sensors = response.get('air_quality_sensors', [])
            
            print(f"✅ Generated {len(thermostats)} thermostats (expected 4)")
            print(f"✅ Generated {len(windows)} windows (expected 4)")
            print(f"✅ Generated {len(aq_sensors)} air quality sensors (expected 2)")
            
            # Check device config is stored
            if 'device_config' in response:
                print("✅ Device config stored in room data")
        
        return success

    def test_configure_room_min_devices(self):
        """Test configuring room with minimum device counts"""
        min_config = {
            "thermostats": 1,
            "windows": 1,
            "air_quality": 1,
            "occupancy": 1,
            "water_leak": 1,
            "noise": 0
        }
        
        success, response = self.run_test(
            "Configure Room (Min Devices)",
            "POST",
            f"rooms/{self.room_id}/configure",
            200,
            data=min_config,
            description="Configure room with minimum device counts"
        )
        
        if success:
            # Verify the configuration was applied
            thermostats = response.get('thermostats', [])
            windows = response.get('windows', [])
            noise_sensor = response.get('noise_sensor')
            
            print(f"✅ Generated {len(thermostats)} thermostat (expected 1)")
            print(f"✅ Generated {len(windows)} window (expected 1)")
            print(f"✅ Noise sensor: {'Present' if noise_sensor else 'None'} (expected None)")
        
        return success

    def test_acknowledge_alert(self):
        """Test acknowledging an alert"""
        # First get room data to find alerts
        room_success, room_data = self.test_get_room_data()
        if not room_success:
            print("❌ Cannot test alert acknowledgment - failed to get room data")
            return False
            
        alerts = room_data.get('alerts', [])
        unacknowledged_alerts = [alert for alert in alerts if not alert.get('acknowledged')]
        
        if not unacknowledged_alerts:
            print("⚠️  No unacknowledged alerts to test")
            return True
            
        # Acknowledge first unacknowledged alert
        alert_id = unacknowledged_alerts[0]['id']
        
        success, response = self.run_test(
            "Acknowledge Alert",
            "PUT",
            f"rooms/{self.room_id}/alerts/{alert_id}/acknowledge",
            200,
            description=f"Acknowledge alert {alert_id}"
        )
        
        if success and response.get('status') == 'acknowledged':
            print(f"✅ Alert {alert_id} acknowledged successfully")
        
        return success

    def test_invalid_endpoints(self):
        """Test error handling for invalid endpoints"""
        # Test non-existent room
        invalid_room_success, _ = self.run_test(
            "Invalid Room ID",
            "GET",
            "rooms/invalid-room",
            404,
            description="Test 404 for non-existent room"
        )
        
        # Test non-existent thermostat
        invalid_thermo_success, _ = self.run_test(
            "Invalid Thermostat ID",
            "PUT",
            f"rooms/{self.room_id}/thermostats/invalid-thermo",
            404,
            data={"target_temp": 20.0},
            description="Test 404 for non-existent thermostat"
        )
        
        return invalid_room_success and invalid_thermo_success

def main():
    print("🏠 Smart Room API Testing Suite")
    print("=" * 50)
    
    tester = SmartRoomAPITester()
    
    # Run all tests
    test_results = []
    
    print("\n📡 Basic API Tests")
    test_results.append(tester.test_api_root()[0])
    
    print("\n🏠 Room Data Tests")
    test_results.append(tester.test_get_room_data()[0])
    
    print("\n⚙️  Configuration Tests")
    test_results.append(tester.test_get_room_config()[0])
    test_results.append(tester.test_configure_room_max_devices())
    test_results.append(tester.test_configure_room_min_devices())
    
    print("\n🌡️  Thermostat Tests")
    test_results.append(tester.test_update_thermostat())
    
    print("\n📋 Logs Tests")
    test_results.append(tester.test_get_room_logs())
    
    print("\n⚡ Automation Tests")
    test_results.append(tester.test_toggle_automation())
    
    print("\n🚨 Alert Tests")
    test_results.append(tester.test_acknowledge_alert())
    
    print("\n❌ Error Handling Tests")
    test_results.append(tester.test_invalid_endpoints())
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        failed_tests = tester.tests_run - tester.tests_passed
        print(f"⚠️  {failed_tests} test(s) failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())