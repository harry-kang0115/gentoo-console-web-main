import { FileDownload, FileUpload } from "../Units/FileTransfer"

const AgentCreate = () => {
    return (
        <div>
            <div>
                <FileDownload />
                <FileUpload acceptable='.xlsx' />
            </div>
        </div>
    )
}

export default AgentCreate;