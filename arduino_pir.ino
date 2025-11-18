int PIR_PIN = 2;
int last = LOW;

void setup(){
  pinMode(PIR_PIN, INPUT);
  Serial.begin(9600);
}

void loop(){
  int val = digitalRead(PIR_PIN);
  if (val == HIGH && last == LOW){
    Serial.println("1");
  }
  last = val;
  delay(20);
}
