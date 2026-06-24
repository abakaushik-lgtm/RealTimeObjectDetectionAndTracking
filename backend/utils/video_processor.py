import cv2
import numpy as np

# A distinct color palette for different object classes to make it visually pleasing
CLASS_COLORS = {
    0: (255, 87, 34),    # Person: Deep Orange
    1: (0, 150, 136),    # Bicycle: Teal
    2: (33, 150, 243),   # Car: Blue
    3: (156, 39, 176),   # Motorcycle: Purple
    5: (255, 193, 7),    # Bus: Amber
    7: (121, 85, 72),    # Truck: Brown
    15: (233, 30, 99),   # Cat: Pink
    16: (63, 81, 181),   # Dog: Indigo
    56: (205, 220, 57),  # Chair: Lime
    63: (0, 188, 212),   # Laptop: Cyan
    67: (139, 195, 74),  # Mobile Phone: Light Green
}

def get_color(class_id):
    return CLASS_COLORS.get(class_id, (0, 255, 0)) # Default green

def draw_tracking_info(frame, tracks, class_names):
    """
    Draws bounding boxes, labels, tracking IDs, and trajectories on the frame.
    """
    for track in tracks:
        track_id = track['track_id']
        ltrb = track['bbox']
        class_id = track['class_id']
        trajectory = track['trajectory']
        
        # Get dynamic color
        color = get_color(class_id)
        
        # Draw bounding box
        x1, y1, x2, y2 = map(int, ltrb)
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
        
        # Draw trajectory
        if len(trajectory) > 1:
            for i in range(1, len(trajectory)):
                thickness = int(np.sqrt(64 / float(i + 1)) * 2)
                cv2.line(frame, trajectory[i - 1], trajectory[i], color, thickness)
        
        # Label with Class Name & Track ID
        class_name = class_names[class_id] if class_id is not None and class_id in class_names else "Unknown"
        label = f"{class_name} ID:{track_id}"
        
        # Draw label background
        (w, h), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 1)
        cv2.rectangle(frame, (x1, y1 - 20), (x1 + w, y1), color, -1)
        
        # Draw text
        cv2.putText(frame, label, (x1, y1 - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
    return frame
