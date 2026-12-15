import { useState } from "react";
import "./AssessmentGaps.css";
export default function AssessmentGaps({createdGaps, setCreatedGaps, createdActionItems, setCreatedActionItems, isReviewComplete}) {

    const [activeGapsTab, setActiveGapsTab] = useState("gaps");
    const [expandedGapId, setExpandedGapId] = useState(null);
    const [activeResponseGapId, setActiveResponseGapId] = useState(null);
    const [responseText, setResponseText] = useState("");
    const [actionTitle, setActionTitle] = useState("");
    const [actionDescription, setActionDescription] = useState("");
    const [actionAssignee, setActionAssignee] = useState("");
    const [actionPriority, setActionPriority] = useState("medium");
    const [actionEvidenceGapId, setActionEvidenceGapId] = useState("");
    const [trackResponseError, setTrackResponseError] = useState("");
    const [actionItemMissingFieldsErrorMessage, setActionItemMissingFieldsErrorMessage] = useState("");


    function handleResolveGap(gapId, gapStatus) {
        if (isReviewComplete) {
            return;
        }

        setCreatedGaps(previousGaps => {
           return previousGaps.map(gaps => {
               if (gapId === gaps.id) {
                   return {
                       ...gaps,
                       status: gapStatus
                   }
               }
               return gaps;
           })
        });
    }

    function handleSubmitResponse(gapId, gapResponse) {

        if (isReviewComplete) {
            return;
        }

        if (gapResponse.trim() === "") {
            setTrackResponseError("Please create a response before submitting");
            return
        }
            setCreatedGaps(previousGaps => {
                return previousGaps.map(gaps => {
                    if (gapId === gaps.id) {
                        return {
                            ...gaps,
                            responses: [...gaps.responses, gapResponse]
                        }
                    }
                    return gaps;
                })
            });
        setResponseText("")
        setTrackResponseError("");
        setActiveResponseGapId(null);
        }

        function handleCreateActionItem() {

        if (isReviewComplete === true) {
            return;
        }

        if (actionTitle.trim() === "" || actionDescription.trim() === "" || actionAssignee.trim() === "") {
            setActionItemMissingFieldsErrorMessage("Please be sure to fill out all fields");
            return;
        }

        const newActionItem = {
            id: crypto.randomUUID(),
            title: actionTitle,
            description: actionDescription,
            assignee: actionAssignee,
            status: "open",
            evidenceGapId: actionEvidenceGapId || null,
            priorityLevel: actionPriority
        }

        setCreatedActionItems(actionItems => [
            ...actionItems,
            newActionItem
        ])

        setActionTitle("");
        setActionDescription("");
        setActionAssignee("");
        setActionPriority("medium");
        setActionEvidenceGapId("");
        setActionItemMissingFieldsErrorMessage("");
    }

    function handleUpdateActionStatus(actionId, newStatus) {
           !isReviewComplete && (setCreatedActionItems(actionItems => {
            return actionItems.map((item) => {
                if (item.id === actionId) {
                    return {
                        ...item,
                        status: newStatus
                    }
                }
                return item;
            })
        }))
    }

    const openActionItems = createdActionItems.filter((actionItem) => actionItem.status === "open");
    const inProgressActionItems = createdActionItems.filter((actionItem) => actionItem.status === "in_progress");
    const completedActionItems = createdActionItems.filter((actionItem) => actionItem.status === "completed");

    return (
        <>
            <div className="evidence-gap-action-item-view-toggle-btns">
                <button type="button" aria-pressed={activeGapsTab === "gaps"} className={`gaps-nav-btn ${activeGapsTab === "gaps" ? "active" : ""}`} onClick={() => setActiveGapsTab("gaps")}>Evidence Gaps</button>
                <button type="button" aria-pressed={activeGapsTab === "actions"} className={`actions-nav-btn ${activeGapsTab === "actions" ? "active" : ""}`} onClick={() => setActiveGapsTab("actions")}>Action Items</button>
            </div>
            <section className="evidence-gap-landing-page">
                <h3>{activeGapsTab === "gaps" ? "EVIDENCE GAPS" : "ACTION ITEMS"}</h3>
                {createdGaps.length > 0 && activeGapsTab === "gaps" ? createdGaps.map(gapsMade => (
                    <article key={gapsMade.id} className="gap-created-card">
                        <button type="button" className="hide-and-more-details-btn" onClick={() => expandedGapId === gapsMade.id ? setExpandedGapId(null) : setExpandedGapId(gapsMade.id)}>
                            {expandedGapId === gapsMade.id ? "Hide" : "Details"}
                        </button>

                        <div className="gap-id-and-status">
                            <p>{gapsMade.reviewQuestionId}</p>
                            {/*Will eventually add more badge options here*/}
                            <div className="gap-badge-status">
                                <span className={gapsMade.status === "open" ? "gap-badge-open" : "gap-badge-resolved"}>{gapsMade.status}</span>
                            </div>
                        </div>
                        <h4>{gapsMade.title}</h4>
                        <hr></hr>
                        {expandedGapId === gapsMade.id && (
                            <div>
                                <h4>Description</h4>
                                <p>{gapsMade.description}</p>
                                <h4>Requested Evidence</h4>
                                <p>{gapsMade.requestedEvidence}</p>

                                <div>
                                    {gapsMade.responses.length > 0 && (
                                        <>
                                            <h4>Responses</h4>
                                            <div className="response-section">
                                                {gapsMade.responses.map((response, index) => {
                                                    return <p key={index}>{response}</p>;
                                                })}
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="status-and-additional-action-btns">
                                    {
                                        activeResponseGapId !== gapsMade.id && (
                                            <button type="button" className="add-response-btn" disabled={isReviewComplete} onClick={() => {
                                                setActiveResponseGapId(gapsMade.id)
                                                setResponseText("");
                                                setTrackResponseError("");
                                            }
                                            }>Add Response</button>
                                        )
                                    }




                                    <button type="button" className={gapsMade.status === "open" ? "resolve-gap-btn" : "reopen-gap-btn"} disabled={isReviewComplete} onClick={() => handleResolveGap(gapsMade.id, gapsMade.status === "open" ?
                                        "resolved" : "open")}>{gapsMade.status === "open" ? "Resolve Gap" : "Reopen Gap"}</button>
                                </div>
                                {
                                    activeResponseGapId === gapsMade.id && isReviewComplete === false && (

                                        <div className="response-form-box">
                                            <label className="add-response-title" htmlFor="active-response-text">Add Response</label>
                                            <textarea id="active-response-text" value={responseText} placeholder="Enter your response..." onChange={(event) => setResponseText(event.target.value)}/>

                                            {trackResponseError && (
                                                <p className="response-error" role="alert">
                                                    {trackResponseError}
                                                </p>
                                            )}
                                            <div>
                                                <button className="cancel-response-btn" type="button" onClick={() =>  {
                                                    setActiveResponseGapId(null)
                                                    setResponseText("");
                                                    setTrackResponseError("");
                                                }}>Cancel</button>
                                                <button className="submit-response-btn" type="button" onClick={() => handleSubmitResponse(gapsMade.id, responseText)}>
                                                    Submit Response
                                                </button>

                                            </div>

                                        </div>
                                    )
                                }
                            </div>

                        )}

                    </article>
                )): activeGapsTab === "actions" ?
                    <div>
                        {isReviewComplete === false && (
                            <>
                                <h4>Create Action Item</h4>
                                <input id="action-item-title" readOnly={isReviewComplete} value={actionTitle} placeholder="Describe the action item" onChange={(event) => setActionTitle(event.target.value)}/>
                                <textarea id="action-item-description" readOnly={isReviewComplete} value={actionDescription} onChange={(event) => setActionDescription(event.target.value)}/>
                                <input id="action-item-assignee" readOnly={isReviewComplete} value={actionAssignee} placeholder="name of assignee" onChange={(event) => setActionAssignee(event.target.value)}/>
                                <select value={actionPriority} disabled={isReviewComplete} onChange={(event) => setActionPriority(event.target.value)}>
                                    <option value="low">low</option>
                                    <option value="medium">medium</option>
                                    <option value="high">high</option>
                                </select>
                                <select value={actionEvidenceGapId} disabled={isReviewComplete} onChange={(event) => setActionEvidenceGapId(event.target.value)}>
                                    <option value="">No associated evidence gap</option>
                                    {createdGaps.map((gaps) => (
                                        <option value={gaps.id} key={gaps.id}>{gaps.title}</option>
                                    ))}
                                </select>
                                {actionItemMissingFieldsErrorMessage && (
                                    <p className="response-error" role="alert">
                                        {actionItemMissingFieldsErrorMessage}
                                    </p>
                                )}
                                <button type="button" disabled={isReviewComplete} onClick={() => handleCreateActionItem()}>Create Action Item</button>

                            </>)}

                        <div className="action-board">
                            <section className="action-column">
                                <h4>Open</h4>
                                {openActionItems.length}
                                {openActionItems.length !== 0 ? openActionItems.map((actionItems) => (
                                    <article key={actionItems.id}>
                                        <p className="action-card-title">{actionItems.title}</p>
                                        <p className="action-card-assignee">{actionItems.assignee}</p>
                                        <p className={`action-card-priority priority-${actionItems.priorityLevel}`}>{actionItems.priorityLevel}</p>
                                        <select className="action-card-status" disabled={isReviewComplete} value={actionItems.status} onChange={(event) => handleUpdateActionStatus(actionItems.id, event.target.value)}>
                                            <option value="open">Open</option>
                                            <option value="in_progress">In progress</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </article>
                                )) : "No open action items"}
                            </section>

                            <section className="action-column">
                                <h4>In Progress</h4>
                                {inProgressActionItems.length}
                                {inProgressActionItems.length !== 0 ? inProgressActionItems.map((actionItems) => (
                                    <article key={actionItems.id}>
                                        <p className="action-card-title">{actionItems.title}</p>
                                        <p className="action-card-assignee">{actionItems.assignee}</p>
                                        <p className={`action-card-priority priority-${actionItems.priorityLevel}`}>{actionItems.priorityLevel}</p>
                                        <select className="action-card-status" disabled={isReviewComplete} value={actionItems.status} onChange={(event) => handleUpdateActionStatus(actionItems.id, event.target.value)}>
                                            <option value="open">Open</option>
                                            <option value="in_progress">In progress</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </article>
                                )) : "No action items in progress"}
                            </section>

                            <section className="action-column">
                                <h4>Completed</h4>
                                {completedActionItems.length}
                                {completedActionItems.length !== 0 ? completedActionItems.map((actionItems) => (
                                    <article key={actionItems.id}>
                                        <p className="action-card-title">{actionItems.title}</p>
                                        <p className="action-card-assignee">{actionItems.assignee}</p>
                                        <p className={`action-card-priority priority-${actionItems.priorityLevel}`}>{actionItems.priorityLevel}</p>
                                        <select className="action-card-status" disabled={isReviewComplete} value={actionItems.status} onChange={(event) => handleUpdateActionStatus(actionItems.id, event.target.value)}>
                                            <option value="open">Open</option>
                                            <option value="in_progress">In progress</option>
                                            <option value="completed">Completed</option>
                                        </select>
                                    </article>
                                )) : "No completed action items"}
                            </section>

                        </div>

                    </div> : <p>No evidence gaps have been created yet.</p>}

            </section>
        </>

    )
}