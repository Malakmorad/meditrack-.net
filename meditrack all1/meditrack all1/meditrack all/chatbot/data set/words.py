import re

# Define the words and their associated classes
words = ['!', "'","'d", "'s", ',', '.', 'a', 'about', 'accept', 'accepted', 'access', 'accessibility', 'accessible', 'accommodate', 'activity', 'ada', 'address', 'adjustment', 'allergy', 'allow', 'allowed', 'am', 'an', 'animal', 'any', 'anyone', 'are', 'arrive', 'at', 'avaiable', 'available', 'bad', 'benefit', 'birthday', 'book', 'booking', 'bot', 'bring', 'business', 'bye', 'call', 'can', 'cancel', 'cancellation', 'card', 'cash', 'cat', 'cater', 'celebrate', 'chair', 'change', 'chatbot', 'check', 'chicken', 'child', 'child-friendly', 'choice', 'close', 'cold', 'come', 'complaint', 'compliant', 'connect', 'contactless', 'corporate', 'cost', 'credit', 'current', 'customer', 'dairy-free', 'date', 'day', 'deal', 'debit', 'deliver', 'delivery', 'describe', 'dessert', 'detail', 'diet', 'dietary', 'dine', 'disabled', 'discount', 'dish', 'do', 'doe', 'dog', 'drink', 'earn', 'event', 'experience', 'facility', 'family', 'feature', 'feedback', 'file', 'find', 'five', 'food', 'for', 'form', 'free', 'from', 'get', 'gift', 'give', 'gluten-free', 'go', 'good', 'goodbye', 'googlepay', 'group', 'guest', 'happy', 'have', 'hello', 'helpful', 'hey', 'hi', 'high', 'history', 'host', 'hour', 'how', 'i', 'identify', 'in', 'information', 'internet', 'is', 'issue', 'item', 'join', 'kid', 'kind', 'know', 'large', 'late', 'later', 'latest', 'leave', 'like', 'located', 'location', 'long', 'longer', 'lot', 'loyalty', 'lunch', 'make', 'manager', 'me', 'meal', 'membership', 'menu', 'method', 'mobile', 'modify', 'much', 'my', 'name', 'nearby', 'need', 'night', 'not', 'now', 'nut-free', 'of', 'offer', 'on', 'online', 'only', 'open', 'opening', 'operation', 'option', 'order', 'our', 'outdoor', 'park', 'parking', 'party', 'password', 'pay', 'payment', 'paytm', 'perk', 'permitted', 'pet', 'pet-friendly', 'pick', 'pickup', 'pizza', 'place', 'planning', 'point', 'policy', 'poor', 'price', 'private', 'program', 'promotion', 'provide', 'provided', 'purchase', 'quality', 'ramp', 'rate', 'reach', 'received', 'recommend', 'refund', 'reschedule', 'reservation', 'reserve', 'restaurant', 'restriction', 'restroom', 'review', 'reward', 'right', 'room', 'seating', 'see', 'sell', 'serve', 'service', 'share', 'show', 'sign', 'some', 'space', 'speak', 'special', 'status', 'suitable', 'table', 'take', 'takeaway', 'takeout', 'talking', 'tell', 'thank', 'thanks', 'that', 'the', 'there', 'this', 'time', 'to', 'today', 'tomorrow', 'tonight', 'track', 'two', 'type', 'unique', 'up', 'update', 'use', 'veg', 'vegan', 'vegetarian', 'wa', 'want', 'way', 'week', 'weekend', 'what', 'wheelchair', 'when', 'where', 'which', 'who', 'wi-fi', 'will', 'wireless', 'with', 'work', 'wrong', 'you', 'your', 'yourself']

classes = ['about_restaurant', 'accessibility', 'cancellation', 'chatbot_name', 'chicken_cost', 'child_friendly', 'complaint', 'delivery', 'dietary_restrictions', 'feedback', 'goodbye', 'greeting', 'items', 'location', 'loyalty_program', 'menu', 'opening_hours', 'order_status', 'parking', 'payment_methods', 'payments', 'pet_policy', 'promotion', 'reservation', 'reservation_changes', 'special', 'special_events', 'takeout', 'thanks', 'veg_cost', 'wifi']

# Create a mapping of words to their corresponding classes
word_class_mapping = {
    'about': 'about_restaurant',
    'access': 'accessibility',
    'cancel': 'cancellation',
    'chatbot': 'chatbot_name',
    'chicken': 'chicken_cost',
    'child': 'child_friendly',
    'complaint': 'complaint',
    'delivery': 'delivery',
    'diet': 'dietary_restrictions',
    'feedback': 'feedback',
    'goodbye': 'goodbye',
    'greeting': 'greeting',
    'items': 'items',
    'location': 'location',
    'loyalty': 'loyalty_program',
    'menu': 'menu',
    'opening': 'opening_hours',
    'order': 'order_status',
    'parking': 'parking',
    'payment': 'payment_methods',
    'payments': 'payments',
    'pet': 'pet_policy',
    'promotion': 'promotion',
    'reservation': 'reservation',
    'special': 'special',
    'takeout': 'takeout',
    'thanks': 'thanks',
    'wifi': 'wifi'
}

# Normalize user input (convert to lowercase and remove non-alphabetical characters)
def normalize_input(user_input):
    return re.sub(r'[^a-zA-Z\s]', '', user_input.lower())

# Match the user input to the classes based on the words
def match_class(user_input):
    user_input = normalize_input(user_input)
    matched_classes = set()
    
    # Loop through the words and check if they appear in the user input
    for word in words:
        if word in user_input:
            matched_classes.add(word_class_mapping.get(word, None))
    
    if matched_classes:
        return matched_classes
    else:
        return ["Sorry, I couldn't find a matching category."]

# Main function to interact with the chatbot
def chat_with_user():
    print("Customer Service Chatbot: Hello! How can I help you today?")
    
    while True:
        user_input = input("You: ")
        
        # If the user says goodbye, end the chat
        if "bye" in normalize_input(user_input):
            print("Customer Service Chatbot: Goodbye!")
            break
        
        matched_classes = match_class(user_input)
        print(f"Customer Service Chatbot: I believe you're asking about: {', '.join(matched_classes)}")

if __name__ == "__main__":
    chat_with_user()
