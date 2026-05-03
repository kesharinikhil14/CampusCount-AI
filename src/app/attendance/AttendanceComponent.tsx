"use client";

import { useEffect, useRef, useState } from "react";
import * as faceapi from "@vladmandic/face-api";
import { Camera, Upload, CheckCircle, UserPlus, PlayCircle, StopCircle, RefreshCw, Clock, Send } from "lucide-react";

type PersonInfo = {
  name: string;
  designation: string;
};

type AttendanceRecord = PersonInfo & {
  punchIn: number;
  punchOut: number;
};

export default function AttendanceComponent() {
  const [activeTab, setActiveTab] = useState<"train" | "attendance">("train");
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Train State
  const [personName, setPersonName] = useState("");
  const [personDesignation, setPersonDesignation] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [trainingStatus, setTrainingStatus] = useState<string>("");
  const [isTraining, setIsTraining] = useState(false);
  const [trainedPeople, setTrainedPeople] = useState<PersonInfo[]>([]);

  // Attendance State
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [attendanceList, setAttendanceList] = useState<Map<string, AttendanceRecord>>(new Map());
  const [faceMatcher, setFaceMatcher] = useState<any>(null);
  const alertedFacesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri("/models"),
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ]);
        setModelsLoaded(true);
        loadTrainedData();
        syncBackendDataset();
      } catch (err) {
        console.error("Error loading models:", err);
      }
    };
    loadModels();
  }, []);

  const loadTrainedData = () => {
    const stored = localStorage.getItem("trainedFaceData");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        const labeledDescriptors = data.map(
          (d: any) =>
            new faceapi.LabeledFaceDescriptors(
              d.label,
              d.descriptors.map((desc: any) => new Float32Array(Object.values(desc)))
            )
        );
        if (labeledDescriptors.length > 0) {
          // Changed distance threshold to 0.48 - strict enough to stop ghosts, forgiving enough for slight lighting changes
          const matcher = new faceapi.FaceMatcher(labeledDescriptors, 0.48);
          setFaceMatcher(matcher);
          
          const peopleInfo: PersonInfo[] = [];
          data.forEach((d: any) => {
            try {
               const parsed = JSON.parse(d.label);
               peopleInfo.push(parsed);
            } catch(e) {
               peopleInfo.push({ name: d.label, designation: "N/A" });
            }
          });
          setTrainedPeople(peopleInfo);
        }
      } catch (e) {
        console.error("Error parsing trained data", e);
      }
    }
  };

  const syncBackendDataset = async () => {
    try {
      const res = await fetch('/api/faces');
      const json = await res.json();
      if (!json.success || !json.data || json.data.length === 0) return;

      const stored = localStorage.getItem("trainedFaceData");
      let trainedData = stored ? JSON.parse(stored) : [];
      let updated = false;

      for (const person of json.data) {
        const encodedLabel = JSON.stringify({ name: person.name, designation: person.designation });
        
        // Skip if already trained in local storage
        if (trainedData.find((d: any) => d.label === encodedLabel)) {
          continue;
        }

        console.log(`Auto-learning backend data for ${person.name}...`);
        const descriptors: Float32Array[] = [];

        for (const imgUrl of person.images) {
          try {
            const img = await faceapi.fetchImage(imgUrl);
            const detection = await faceapi
              .detectSingleFace(img)
              .withFaceLandmarks()
              .withFaceDescriptor();

            if (detection) {
              descriptors.push(detection.descriptor);
            }
          } catch (e) {
            console.error(`Failed to learn image ${imgUrl}`, e);
          }
        }

        if (descriptors.length > 0) {
          trainedData.push({
            label: encodedLabel,
            descriptors: descriptors.map(d => Array.from(d)),
          });
          updated = true;
        }
      }

      if (updated) {
        localStorage.setItem("trainedFaceData", JSON.stringify(trainedData));
        loadTrainedData(); // Reload matcher
      }
    } catch (e) {
      console.error("Failed to sync backend dataset", e);
    }
  };

  const handleTrainImages = async () => {
    if (!personName || !personDesignation || files.length === 0) {
      alert("Please provide a name, designation, and at least 1 image.");
      return;
    }
    setIsTraining(true);
    setTrainingStatus("Processing images...");

    const descriptors: Float32Array[] = [];

    for (const file of files) {
      try {
        const img = await faceapi.bufferToImage(file);
        const detection = await faceapi
          .detectSingleFace(img)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (detection) {
          descriptors.push(detection.descriptor);
        } else {
          console.warn(`No face detected in ${file.name}`);
        }
      } catch (e) {
        console.error("Error processing image", file.name, e);
      }
    }

    if (descriptors.length === 0) {
      setTrainingStatus("Failed to detect faces in provided images. Try different angles/lighting.");
      setIsTraining(false);
      return;
    }

    const encodedLabel = JSON.stringify({ name: personName, designation: personDesignation });

    const stored = localStorage.getItem("trainedFaceData");
    let trainedData = stored ? JSON.parse(stored) : [];
    
    // Remove if already exists to update
    trainedData = trainedData.filter((d: any) => d.label !== encodedLabel);
    
    trainedData.push({
      label: encodedLabel,
      descriptors: descriptors.map(d => Array.from(d)),
    });

    localStorage.setItem("trainedFaceData", JSON.stringify(trainedData));
    
    setTrainingStatus(`Successfully trained for ${personName} with ${descriptors.length} face angles!`);
    setPersonName("");
    setPersonDesignation("");
    setFiles([]);
    setIsTraining(false);
    loadTrainedData();
    
    setTimeout(() => setTrainingStatus(""), 5000);
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setIsWebcamActive(true);
      // Wait for React to render the video element
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (err: any) {
      console.error("Error accessing webcam: ", err);
      let errorMsg = "Could not access the camera. Please make sure it's connected and you've granted browser permissions.";
      if (err.name === 'NotAllowedError') errorMsg = 'Camera permission denied. Please allow camera access in your browser settings.';
      if (err.name === 'NotFoundError') errorMsg = 'No camera device found on this system.';
      alert(errorMsg);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsWebcamActive(false);
      
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const handleVideoPlay = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const displaySize = { width: videoRef.current.width, height: videoRef.current.height };
    faceapi.matchDimensions(canvasRef.current, displaySize);

    setInterval(async () => {
      if (!isWebcamActive || !videoRef.current) return;

      // Balanced inputSize: 320. Finds multiple faces easily without completely destroying real-time performance rendering.
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 }))
        .withFaceLandmarks()
        .withFaceDescriptors();

      const resizedDetections = faceapi.resizeResults(detections, displaySize);
      
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        resizedDetections.forEach((d: any, i: number) => {
          let displayName = "Unregistered Person";
          let info: PersonInfo | null = null;
          
          if (faceMatcher) {
            const result = faceMatcher.findBestMatch(d.descriptor);
            if (result.label !== "unknown") {
              try {
                info = JSON.parse(result.label);
                displayName = info?.name || result.label;
              } catch(e) { displayName = result.label; }
            }
          }
          
          const box = resizedDetections[i].detection.box;
          const drawBox = new faceapi.draw.DrawBox(box, { label: displayName });
          if(canvasRef.current) {
              drawBox.draw(canvasRef.current);
          }

          if (info) {
             // Only log identified people!
             const lookupLabel = typeof displayName === "string" ? displayName : "Unknown";
             const now = Date.now();
             
             // Guarantee strictly ONE message is triggered by using a persistent Ref memory lock
             if (!alertedFacesRef.current.has(lookupLabel)) {
                 alertedFacesRef.current.add(lookupLabel);
                 // Fire instant fully automated ZERO-TOUCH WhatsApp alert!
                 triggerAutoPunchInAlert(info!.name, info!.designation, now);
             }

             setAttendanceList((prev) => {
              const newMap = new Map(prev);
              const existing = newMap.get(lookupLabel);
              
              if (existing) {
                newMap.set(lookupLabel, { ...existing, punchOut: now });
              } else {
                newMap.set(lookupLabel, { 
                   name: info!.name, 
                   designation: info!.designation, 
                   punchIn: now, 
                   punchOut: now 
                });
              }
              return newMap;
            });
          }
        });
      }
    }, 500);
  };

  const triggerAutoPunchInAlert = async (name: string, designation: string, timeStamp: number) => {
    let base64Image = "";

    // 1. In-memory Photographic Snapshot (NO DOWNLOAD)
    if (videoRef.current && canvasRef.current) {
        try {
            const snapCanvas = document.createElement('canvas');
            snapCanvas.width = videoRef.current.videoWidth || 1280;
            snapCanvas.height = videoRef.current.videoHeight || 720;
            const ctx = snapCanvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(videoRef.current, 0, 0, snapCanvas.width, snapCanvas.height);
                ctx.drawImage(canvasRef.current, 0, 0, snapCanvas.width, snapCanvas.height);
                base64Image = snapCanvas.toDataURL('image/jpeg');
            }
        } catch(e) { console.error("Auto snap failed", e); }
    }

    // 2. Headless Image Hosting & Native WhatsApp Trigger
    const timeStr = new Date(timeStamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const customMessage = `🚨 *INSTANT PUNCH-IN ALERT*\n\n👤 *Name:* ${name}\n💼 *Role:* ${designation}\n✅ *Punch In:* ${timeStr}\n❌ *Last Seen:* ${timeStr}`;
    
    try {
        let imageUrl = "";
        
        // Rapid proxy picture to free CDN securely through our backend to evade strict Browser CORS policies!
        if (base64Image) {
            const upRes = await fetch('/api/upload', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ imageBase64: base64Image })
            });
            const upData = await upRes.json();
            if (upData.success) {
               imageUrl = upData.url;
            } else {
               console.error("Upload proxy rejected", upData.error);
            }
        }

        const finalPayload = imageUrl 
            ? `${customMessage}\n\n📸 *Proof:* ${imageUrl}`
            : customMessage;

        // 3. Fire the Silent Headless Twilio API (Ghost Protocol)
        fetch('/api/whatsapp', {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ 
               count: 1, 
               timestamp: timeStamp, 
               customMessage: finalPayload, 
               imageUrl 
           })
        }).then(r => console.log("Twilio proxy triggered.")).catch(e => console.error("Twilio side failed", e));

        // 4. Also launch the native Personal WhatsApp popup fallback directly to your number!
        const phoneNumber = "919336237373";
        const waLink = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(finalPayload)}`;
        
        try {
            window.open(waLink, '_self');
            setTimeout(() => {
                window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(finalPayload)}`, '_blank');
            }, 500);
        } catch (err) {
            console.error("Personal popup blocked by browser.", err);
        }

    } catch(e) {
       console.error("Ghost Protocol WhatsApp Trigger failed", e);
    }
  };

  const formatTime = (ms: number) => {
    const d = new Date(ms);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="min-h-screen z-10 relative text-white p-6 font-sans mt-8 w-full">
      <div className="max-w-7xl mx-auto w-full">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mb-4 tracking-tight">
            NeuralFace Attendance
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Train the AI to recognize individuals, their roles, and track punch-in / punch-out times automatically.
          </p>
        </header>

        {!modelsLoaded ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mb-4" />
            <p className="text-xl font-medium animate-pulse">Loading Deep Neural Models...</p>
            <p className="text-gray-500 mt-2">Connecting to face-api weights</p>
          </div>
        ) : (
          <div className="bg-gray-900/70 backdrop-blur-xl border border-gray-700/50 rounded-3xl overflow-hidden shadow-2xl">
            <div className="flex border-b border-gray-700/50">
              <button
                onClick={() => { setActiveTab("train"); stopWebcam(); }}
                className={`flex-1 py-4 px-6 text-center text-lg font-medium transition-colors duration-300 flex items-center justify-center gap-2 ${
                  activeTab === "train" ? "bg-blue-600/20 text-blue-400 border-b-2 border-blue-500" : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                }`}
              >
                <UserPlus className="w-5 h-5" /> Train Identity
              </button>
              <button
                onClick={() => setActiveTab("attendance")}
                className={`flex-1 py-4 px-6 text-center text-lg font-medium transition-colors duration-300 flex items-center justify-center gap-2 ${
                  activeTab === "attendance" ? "bg-purple-600/20 text-purple-400 border-b-2 border-purple-500" : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                }`}
              >
                <Camera className="w-5 h-5" /> Active Scanner
              </button>
            </div>

            <div className="p-8">
              {activeTab === "train" && (
                <div className="grid md:grid-cols-2 gap-10 items-start">
                  <div className="bg-gray-900/50 rounded-2xl p-6 border border-gray-700/50">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                       Upload Data & Faces
                    </h2>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                        <input
                          type="text"
                          value={personName}
                          onChange={(e) => setPersonName(e.target.value)}
                          placeholder="e.g. Ayesha Sharma"
                          className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Designation / Role</label>
                        <input
                          type="text"
                          value={personDesignation}
                          onChange={(e) => setPersonDesignation(e.target.value)}
                          placeholder="e.g. Senior Developer"
                          className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Select Images (Provide ~5 angles)</label>
                        <div className="relative group">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                               if (e.target.files) {
                                  let selectedFiles = Array.from(e.target.files);
                                  if (selectedFiles.length > 5) selectedFiles = selectedFiles.slice(0, 5);
                                  setFiles(selectedFiles);
                               }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          />
                          <div className="border-2 border-dashed border-gray-600/60 group-hover:border-blue-500 rounded-xl p-6 text-center transition-colors bg-gray-800/30">
                            <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mx-auto mb-2 transition-colors" />
                            <p className="text-gray-300 font-medium">Click to browse or drag & drop</p>
                            <p className="text-gray-500 text-sm mt-1">{files.length > 0 ? `${files.length} file(s) selected` : "Supported formats: JPG, PNG"}</p>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleTrainImages}
                        disabled={isTraining || files.length === 0 || !personName || !personDesignation}
                        className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-blue-500/25 flex items-center justify-center gap-2"
                      >
                        {isTraining ? <RefreshCw className="animate-spin w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                        {isTraining ? "Processing Identify..." : "Train Neural Model"}
                      </button>

                      {trainingStatus && (
                        <div className={`p-4 mt-2 rounded-xl text-sm font-medium flex items-center gap-2 ${trainingStatus.includes("Successfully") ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                          <CheckCircle className="w-4 h-4 flex-shrink-0" /> {trainingStatus}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-200 mb-6 flex items-center gap-2">
                       Enrolled Personnel ({trainedPeople.length})
                    </h2>
                    {trainedPeople.length === 0 ? (
                      <div className="bg-gray-900/30 rounded-2xl p-8 border border-gray-700/50 text-center">
                        <UsersIcon className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-400">No profiles exist. Extract their features first.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {trainedPeople.map((person, idx) => (
                           <div key={idx} className="bg-gray-800/80 rounded-xl p-4 border border-gray-700/50 flex items-center gap-4 hover:border-gray-500 transition-colors">
                             <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-fuchsia-500 flex flex-shrink-0 items-center justify-center font-bold text-white text-lg uppercase shadow-inner">
                               {person.name?.charAt(0)}
                             </div>
                             <div className="flex flex-col min-w-0">
                               <span className="font-bold text-gray-100 truncate">{person.name}</span>
                               <span className="text-xs font-medium text-blue-400 truncate uppercase tracking-widest">{person.designation}</span>
                             </div>
                           </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "attendance" && (
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="flex-[2]">
                    <div className="relative rounded-2xl overflow-hidden bg-black/50 aspect-[4/3] lg:aspect-video border border-gray-700/50 shadow-2xl flex items-center justify-center">
                      {!isWebcamActive ? (
                         <div className="text-center p-6">
                           <Camera className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                           <p className="text-gray-400 text-lg mb-6">Tracker is inactive</p>
                           <button
                             onClick={startWebcam}
                             className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 px-8 rounded-xl transition-all flex items-center gap-2 mx-auto shadow-lg shadow-blue-600/20"
                           >
                             <PlayCircle className="w-5 h-5" /> Start Tracking
                           </button>
                         </div>
                      ) : (
                        <>
                          <video
                            ref={videoRef}
                            autoPlay
                            muted
                            width={1280}
                            height={720}
                            onPlay={handleVideoPlay}
                            className="absolute z-10 w-full h-full object-cover"
                          />
                          <canvas
                            ref={canvasRef}
                            className="absolute z-20 w-full h-full object-cover"
                          />
                          <button
                             onClick={stopWebcam}
                             className="absolute top-4 right-4 z-30 bg-red-600/80 hover:bg-red-500 text-white backdrop-blur-md font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2 shadow-lg"
                           >
                             <StopCircle className="w-5 h-5" /> Terminate Stream
                           </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 bg-gray-900/60 rounded-2xl border border-gray-700/50 flex flex-col">
                    <div className="p-5 border-b border-gray-700/50 bg-gray-800/30 rounded-t-2xl">
                      <h3 className="font-bold text-lg text-white flex items-center gap-2">
                        <Clock className="text-cyan-400 w-5 h-5" /> Live Attendance Roll
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">Punch In/Out records today</p>
                    </div>
                    
                    <div className="flex-1 p-4 overflow-y-auto max-h-[500px]">
                      {attendanceList.size === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-50 py-10">
                           <UsersIcon className="w-10 h-10 mb-3" />
                           <p className="text-gray-400 text-sm">No one detected yet...</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {Array.from(attendanceList.values()).map((record, idx) => (
                            <div key={idx} className="bg-gray-800/80 p-4 rounded-xl border border-gray-700/50 relative overflow-hidden group">
                              <div className="absolute top-0 left-0 w-1 h-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                              <div className="pl-3">
                                <h4 className="font-bold text-gray-100 flex items-center justify-between">
                                  {record.name}
                                  <span className="text-[10px] font-bold tracking-widest bg-green-500/20 text-green-400 px-2 py-1 rounded-sm uppercase">VERIFIED</span>
                                </h4>
                                <p className="text-xs font-medium text-fuchsia-400 uppercase tracking-widest mt-1 mb-3">{record.designation}</p>
                                
                                <div className="grid grid-cols-2 gap-2 text-xs border-t border-gray-700/50 pt-3">
                                   <div className="flex flex-col">
                                      <span className="text-gray-500 font-semibold mb-1">PUNCH IN</span>
                                      <span className="text-cyan-300 font-mono text-sm">{formatTime(record.punchIn)}</span>
                                   </div>
                                   <div className="flex flex-col">
                                      <span className="text-gray-500 font-semibold mb-1">LAST SEEN</span>
                                      <span className="text-orange-300 font-mono text-sm">{formatTime(record.punchOut)}</span>
                                   </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {attendanceList.size > 0 && (
                      <div className="p-4 border-t border-gray-700/50 bg-gray-800/20 flex flex-col gap-3">
                        <button
                          onClick={() => {
                             setAttendanceList(new Map());
                             alertedFacesRef.current.clear();
                          }}
                          className="w-full hover:bg-red-500/20 text-gray-400 hover:text-red-400 text-sm font-bold tracking-widest uppercase py-3 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                        >
                          Clear Session Logs
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
