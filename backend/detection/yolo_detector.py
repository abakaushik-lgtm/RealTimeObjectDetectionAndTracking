import cv2
from ultralytics import YOLO

class YOLODetector:
    def __init__(self, model_path="yolov8n.pt"):
        # Load the YOLO model
        self.model = YOLO(model_path)
        
        # Classes we want to detect based on user requirements:
        # Person (0), Bicycle (1), Car (2), Motorcycle (3), Bus (5), Truck (7),
        # Cat (15), Dog (16), Mobile Phone (67), Laptop (63), Chair (56)
        self.target_classes = [0, 1, 2, 3, 5, 7, 15, 16, 56, 63, 67]

    def detect(self, frame, conf_thresh=0.5, allowed_classes=None):
        """
        Runs object detection on the given frame.
        Returns:
            list of tuples: [( [left, top, w, h], confidence, class_id ), ...]
            This format is expected by deep-sort-realtime.
        """
        results = self.model(frame, verbose=False)
        detections = []
        
        for result in results:
            boxes = result.boxes
            for box in boxes:
                class_id = int(box.cls[0].item())
                confidence = float(box.conf[0].item())
                
                # Filter by confidence
                if confidence < conf_thresh:
                    continue
                
                # Filter by allowed classes from frontend
                if allowed_classes is not None and len(allowed_classes) > 0 and class_id not in allowed_classes:
                    continue
                
                # Filter by our backend target classes
                if class_id in self.target_classes:
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    w = x2 - x1
                    h = y2 - y1
                    
                    # [ [left, top, w, h], confidence, class_id ]
                    detections.append(([x1, y1, w, h], confidence, class_id))
                    
        return detections

    def get_class_name(self, class_id):
        return self.model.names[class_id]
