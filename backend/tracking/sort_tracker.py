from deep_sort_realtime.deepsort_tracker import DeepSort

class SortTracker:
    def __init__(self, max_age=30, n_init=3, nms_max_overlap=1.0, max_cosine_distance=0.2):
        self.tracker = DeepSort(
            max_age=max_age,
            n_init=n_init,
            nms_max_overlap=nms_max_overlap,
            max_cosine_distance=max_cosine_distance,
            embedder="mobilenet" # use a lightweight embedder for DeepSORT
        )
        
        # Keep track of object trajectories for drawing paths
        self.trajectories = {}
        self.max_trajectory_len = 30
        
        # Keep track of total unique objects seen
        self.total_objects_seen = set()

    def update(self, detections, frame):
        """
        Updates the tracker with new detections.
        """
        # Update tracker
        tracks = self.tracker.update_tracks(detections, frame=frame)
        
        active_tracks = []
        
        for track in tracks:
            if not track.is_confirmed():
                continue
            
            track_id = track.track_id
            self.total_objects_seen.add(track_id)
            
            ltrb = track.to_ltrb() # Left, Top, Right, Bottom
            class_id = track.det_class
            
            # Update trajectory
            center_x = int((ltrb[0] + ltrb[2]) / 2)
            center_y = int((ltrb[1] + ltrb[3]) / 2)
            
            if track_id not in self.trajectories:
                self.trajectories[track_id] = []
                
            self.trajectories[track_id].append((center_x, center_y))
            if len(self.trajectories[track_id]) > self.max_trajectory_len:
                self.trajectories[track_id].pop(0)
                
            active_tracks.append({
                'track_id': track_id,
                'bbox': ltrb,
                'class_id': class_id,
                'trajectory': self.trajectories[track_id]
            })
            
        return active_tracks

    def get_total_count(self):
        return len(self.total_objects_seen)
